import { aiRecommendationSchema, aiPlanResponseSchema } from "@/types";
import type { AIRecommendation, AIPlanResponse } from "@/types";

export function parseRecommendation(raw: string): AIRecommendation {
  const json = JSON.parse(raw);
  return aiRecommendationSchema.parse(json);
}

export function parsePlanResponse(raw: string): AIPlanResponse {
  const json = JSON.parse(raw);
  return aiPlanResponseSchema.parse(json);
}

// Try to extract JSON from a potentially incomplete stream
export function extractPartialJSON(buffer: string): unknown | null {
  try {
    return JSON.parse(buffer);
  } catch {
    // Try to find the last complete JSON object
    const lastBrace = buffer.lastIndexOf("}");
    if (lastBrace > 0) {
      try {
        return JSON.parse(buffer.substring(0, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
