import { NextRequest } from "next/server";
import { z } from "zod/v4";
import { getSessionId } from "@/lib/session";
import { getPlanWithItems } from "@/lib/db/queries/plans";
import { streamGenerate } from "@/lib/ai/ollama-client";

const chatRequestSchema = z.object({
  planId: z.string(),
  message: z.string().min(1).max(1000),
});

const CHAT_SYSTEM_PROMPT = `You are a Korean travel planning assistant AI.
The user has an existing travel itinerary and wants to modify it.
You MUST respond in Korean.
You MUST respond ONLY in valid JSON format.

Your response format:
{
  "message": "modification description in Korean",
  "modifications": [
    {
      "action": "add|remove|update",
      "dayNumber": 1,
      "orderInDay": 1,
      "spotName": "장소명",
      "spotType": "관광지|맛집|카페|숙소|체험",
      "startTime": "09:00",
      "endTime": "11:00",
      "estimatedCost": 10000,
      "note": "메모"
    }
  ]
}`;

export async function POST(request: NextRequest) {
  const sessionId = await getSessionId();

  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Invalid request", details: parsed.error.issues }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    const { planId, message } = parsed.data;

    const plan = getPlanWithItems(planId);
    if (!plan || plan.sessionId !== sessionId) {
      return new Response(
        JSON.stringify({ error: "Plan not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const currentPlan = plan.items
      .map(
        (item) =>
          `Day ${item.dayNumber} #${item.orderInDay}: ${item.spotName} (${item.spotType}) ${item.startTime ?? "?"}-${item.endTime ?? "?"}`
      )
      .join("\n");

    const prompt = `현재 일정:
${currentPlan}

사용자 요청: ${message}

위 일정을 사용자의 요청에 맞게 수정해주세요.`;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullResponse = "";
          for await (const chunk of streamGenerate(
            prompt,
            CHAT_SYSTEM_PROMPT
          )) {
            fullResponse += chunk;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`)
            );
          }

          let parsed;
          try {
            parsed = JSON.parse(fullResponse);
          } catch {
            parsed = { message: fullResponse, modifications: [] };
          }

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ done: true, response: parsed })}\n\n`
            )
          );
        } catch (error) {
          console.error("Chat stream error:", error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "수정 중 오류가 발생했습니다." })}\n\n`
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
  } catch (error) {
    console.error("Chat handler error:", error);
    return new Response(
      JSON.stringify({ error: "채팅 처리 중 오류가 발생했습니다." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
