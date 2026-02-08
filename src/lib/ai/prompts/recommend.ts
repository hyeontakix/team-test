export const RECOMMEND_SYSTEM_PROMPT = `You are a Korean travel recommendation expert AI.
You MUST respond ONLY in valid JSON format.
You MUST respond in Korean language.

Your response format:
{
  "recommendations": [
    {
      "destinationId": "destination ID from the given list",
      "reason": "recommendation reason in Korean (2-3 sentences)",
      "highlights": ["highlight1", "highlight2", "highlight3"],
      "estimatedDailyBudget": estimated daily budget in KRW (number)
    }
  ]
}

Rules:
- Only recommend destinations from the provided candidate list
- Provide 1-3 recommendations, ranked by relevance
- Consider the user's budget, preferences, and travel style
- Be specific about why each destination matches their needs`;

export function buildRecommendPrompt(params: {
  candidates: { id: string; name: string; region: string; description: string; category: string; avgBudgetPerDay: number; tags: string }[];
  travelers: number;
  budgetPerDay?: number;
  tags?: string[];
  region?: string;
}) {
  const candidateList = params.candidates
    .map(
      (c) =>
        `- ID: ${c.id}, 이름: ${c.name}, 지역: ${c.region}, 카테고리: ${c.category}, 1일평균예산: ${c.avgBudgetPerDay}원, 태그: ${c.tags}, 설명: ${c.description}`
    )
    .join("\n");

  return `여행지 추천을 해주세요.

여행 조건:
- 인원: ${params.travelers}명
${params.budgetPerDay ? `- 1인 1일 예산: ${params.budgetPerDay.toLocaleString()}원` : "- 예산: 제한 없음"}
${params.tags?.length ? `- 선호 태그: ${params.tags.join(", ")}` : ""}
${params.region ? `- 선호 지역: ${params.region}` : ""}

후보 여행지:
${candidateList}

위 조건과 후보 여행지를 분석하여, 가장 적합한 여행지를 추천해주세요.`;
}
