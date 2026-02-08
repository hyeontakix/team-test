import { NextRequest, NextResponse } from "next/server";
import { recommendRequestSchema } from "@/types";
import { searchDestinations } from "@/lib/db/queries/destinations";
import { generateJSON } from "@/lib/ai/ollama-client";
import {
  RECOMMEND_SYSTEM_PROMPT,
  buildRecommendPrompt,
} from "@/lib/ai/prompts/recommend";
import { parseRecommendation } from "@/lib/ai/parser";
import { getAICache, setAICache } from "@/lib/ai/cache";

function safeParseTags(tags: string): string[] {
  try {
    return JSON.parse(tags);
  } catch {
    return [];
  }
}

function buildFallbackResponse(
  params: { region?: string; category?: string; budgetPerDay?: number; tags?: string[] }
) {
  const candidates = searchDestinations({
    region: params.region,
    category: params.category,
    maxBudgetPerDay: params.budgetPerDay,
    tags: params.tags,
  });

  return {
    recommendations: candidates.slice(0, 3).map((c) => ({
      destinationId: c.id,
      reason: c.description,
      highlights: safeParseTags(c.tags).slice(0, 3),
      estimatedDailyBudget: c.avgBudgetPerDay,
      destination: { ...c, tags: safeParseTags(c.tags) },
    })),
    fallback: true,
    message: "AI 서비스에 연결할 수 없어 기본 추천을 제공합니다.",
  };
}

export async function POST(request: NextRequest) {
  let params;
  try {
    const body = await request.json();
    params = recommendRequestSchema.parse(body);
  } catch {
    return NextResponse.json(
      { error: "잘못된 요청입니다." },
      { status: 400 }
    );
  }

  try {
    // Check cache first
    const cacheKey = { ...params };
    const cached = getAICache("recommend", cacheKey);
    if (cached) {
      try {
        return NextResponse.json(JSON.parse(cached));
      } catch (error) {
        console.error("Failed to parse cached recommendation:", error);
        // Fall through to regenerate
      }
    }

    // Filter candidates from DB
    const candidates = searchDestinations({
      region: params.region,
      category: params.category,
      maxBudgetPerDay: params.budgetPerDay
        ? params.budgetPerDay * 1.3
        : undefined,
      tags: params.tags,
    });

    if (candidates.length === 0) {
      return NextResponse.json({
        recommendations: [],
        message: "조건에 맞는 여행지가 없습니다. 조건을 변경해보세요.",
      });
    }

    // Ask AI to rank and recommend from candidates
    const prompt = buildRecommendPrompt({
      candidates,
      travelers: params.travelers,
      budgetPerDay: params.budgetPerDay,
      tags: params.tags,
      region: params.region,
    });

    const result = await generateJSON<unknown>(
      prompt,
      RECOMMEND_SYSTEM_PROMPT
    );

    const parsed = parseRecommendation(JSON.stringify(result));

    const enriched = {
      ...parsed,
      recommendations: parsed.recommendations.map((rec) => {
        const dest = candidates.find((c) => c.id === rec.destinationId);
        return {
          ...rec,
          destination: dest
            ? { ...dest, tags: safeParseTags(dest.tags) }
            : null,
        };
      }),
    };

    setAICache("recommend", cacheKey, JSON.stringify(enriched));
    return NextResponse.json(enriched);
  } catch (error) {
    console.error("Recommend error:", error);
    // Fallback: return DB results without AI
    return NextResponse.json(buildFallbackResponse(params));
  }
}
