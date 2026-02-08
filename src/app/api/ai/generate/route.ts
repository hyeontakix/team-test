import { NextRequest } from "next/server";
import { getSessionId } from "@/lib/session";
import {
  getPlanById,
  addPlanItems,
  deletePlanItems,
  updatePlanStatus,
  updatePlanTitle,
} from "@/lib/db/queries/plans";
import {
  getDestinationById,
  getSpotsByDestination,
} from "@/lib/db/queries/destinations";
import { streamGenerate, checkOllamaHealth } from "@/lib/ai/ollama-client";
import { PLAN_SYSTEM_PROMPT, buildPlanPrompt } from "@/lib/ai/prompts/plan";
import { parsePlanResponse } from "@/lib/ai/parser";
import { getAICache, setAICache } from "@/lib/ai/cache";
import { generateFallbackPlan } from "@/lib/ai/fallback";

export async function POST(request: NextRequest) {
  const sessionId = await getSessionId();

  let planId: string;
  try {
    const body = await request.json();
    planId = body.planId;
  } catch {
    return new Response(
      JSON.stringify({ error: "잘못된 요청입니다." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!planId) {
    return new Response(
      JSON.stringify({ error: "Plan ID required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const plan = getPlanById(planId);
  if (!plan || plan.sessionId !== sessionId) {
    return new Response(
      JSON.stringify({ error: "Plan not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!plan.destinationId) {
    return new Response(
      JSON.stringify({ error: "Destination not set" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const destination = getDestinationById(plan.destinationId);
  if (!destination) {
    return new Response(
      JSON.stringify({ error: "Destination not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  const spots = getSpotsByDestination(plan.destinationId);

  // Check cache
  const cacheKey = {
    destinationId: plan.destinationId,
    startDate: plan.startDate,
    endDate: plan.endDate,
    travelers: plan.travelers,
    totalBudget: plan.totalBudget,
    preferences: plan.preferences,
  };
  const cached = getAICache("generate_plan", cacheKey);

  if (cached) {
    try {
      const parsedPlan = JSON.parse(cached);
      deletePlanItems(planId);
      addPlanItems(planId, parsedPlan.items);
      updatePlanStatus(planId, "generated");
      if (parsedPlan.title) updatePlanTitle(planId, parsedPlan.title);

      return new Response(cached, {
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Failed to parse cached plan, regenerating:", error);
      // Fall through to regenerate
    }
  }

  // Check if Ollama is available
  const ollamaAvailable = await checkOllamaHealth();

  if (!ollamaAvailable) {
    // Use fallback plan generation from DB spots
    const fallbackPlan = generateFallbackPlan({
      destinationName: destination.name,
      spots: spots.map((s) => ({
        name: s.name,
        type: s.type,
        description: s.description,
        priceRange: s.priceRange,
        stayDurationMin: s.stayDurationMin,
      })),
      startDate: plan.startDate,
      endDate: plan.endDate,
      travelers: plan.travelers,
      totalBudget: plan.totalBudget ?? undefined,
    });

    deletePlanItems(planId);
    addPlanItems(planId, fallbackPlan.items);
    updatePlanStatus(planId, "generated");
    updatePlanTitle(planId, fallbackPlan.title);
    setAICache("generate_plan", cacheKey, JSON.stringify(fallbackPlan));

    return new Response(JSON.stringify(fallbackPlan), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // AI streaming mode
  let preferences;
  if (plan.preferences) {
    try {
      preferences = JSON.parse(plan.preferences);
    } catch (error) {
      console.error("Failed to parse plan preferences:", error);
    }
  }
  const prompt = buildPlanPrompt({
    destination: {
      name: destination.name,
      region: destination.region,
      description: destination.description,
    },
    spots: spots.map((s) => ({
      name: s.name,
      type: s.type,
      description: s.description,
      priceRange: s.priceRange,
      stayDurationMin: s.stayDurationMin,
      tags: s.tags,
    })),
    startDate: plan.startDate,
    endDate: plan.endDate,
    travelers: plan.travelers,
    totalBudget: plan.totalBudget ?? undefined,
    preferences,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        let fullResponse = "";

        for await (const chunk of streamGenerate(prompt, PLAN_SYSTEM_PROMPT)) {
          fullResponse += chunk;
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`)
          );
        }

        const planResponse = parsePlanResponse(fullResponse);

        deletePlanItems(planId);
        addPlanItems(planId, planResponse.items);
        updatePlanStatus(planId, "generated");
        if (planResponse.title) updatePlanTitle(planId, planResponse.title);

        setAICache("generate_plan", cacheKey, JSON.stringify(planResponse));

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ done: true, plan: planResponse })}\n\n`
          )
        );
      } catch (error) {
        console.error("AI generation error:", error);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              error: "AI 일정 생성 중 오류가 발생했습니다.",
            })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
