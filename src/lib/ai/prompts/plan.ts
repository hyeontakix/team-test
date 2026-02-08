export const PLAN_SYSTEM_PROMPT = `You are a Korean travel itinerary planning expert AI.
You MUST respond ONLY in valid JSON format.
You MUST respond in Korean language.

Your response format:
{
  "title": "여행 일정 제목 (Korean)",
  "summary": "전체 일정 요약 (Korean, 2-3 sentences)",
  "items": [
    {
      "dayNumber": 1,
      "orderInDay": 1,
      "spotName": "장소명 (Korean)",
      "spotType": "관광지|맛집|카페|숙소|체험|이동",
      "startTime": "09:00",
      "endTime": "11:00",
      "estimatedCost": 10000,
      "transportMode": "도보|버스|택시|렌트카",
      "note": "간단한 메모 (Korean, optional)"
    }
  ],
  "totalEstimatedCost": total cost in KRW (number),
  "tips": ["travel tip 1", "travel tip 2"]
}

Rules:
- Create a realistic, detailed day-by-day itinerary
- Include meals (breakfast, lunch, dinner) in the schedule
- Consider travel time between locations
- Start each day around 08:00-09:00 and end by 21:00-22:00
- Include estimated costs for each activity in KRW
- Suggest transportation modes between locations
- Use the provided spots information when available
- Keep the total budget within the user's specified budget if provided`;

export function buildPlanPrompt(params: {
  destination: { name: string; region: string; description: string };
  spots: { name: string; type: string; description: string; priceRange: string; stayDurationMin: number; tags: string }[];
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget?: number;
  preferences?: { style?: string; pace?: string; mustVisit?: string[] };
}) {
  const dayCount =
    Math.ceil(
      (new Date(params.endDate).getTime() -
        new Date(params.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1;

  const spotList = params.spots
    .map(
      (s) =>
        `- ${s.name} (${s.type}): ${s.description} / 가격대: ${s.priceRange} / 체류시간: ${s.stayDurationMin}분 / 태그: ${s.tags}`
    )
    .join("\n");

  return `${params.destination.name} ${dayCount - 1}박 ${dayCount}일 여행 일정을 만들어주세요.

여행 정보:
- 여행지: ${params.destination.name} (${params.destination.region})
- 기간: ${params.startDate} ~ ${params.endDate} (${dayCount - 1}박 ${dayCount}일)
- 인원: ${params.travelers}명
${params.totalBudget ? `- 총 예산: ${params.totalBudget.toLocaleString()}원` : "- 예산: 제한 없음"}
${params.preferences?.style ? `- 여행 스타일: ${params.preferences.style}` : ""}
${params.preferences?.pace ? `- 여행 페이스: ${params.preferences.pace}` : ""}
${params.preferences?.mustVisit?.length ? `- 꼭 가고 싶은 곳: ${params.preferences.mustVisit.join(", ")}` : ""}

이용 가능한 관광지/맛집:
${spotList}

위 정보를 바탕으로 ${dayCount}일간의 상세 일정을 만들어주세요.
각 일정 항목에 시작/종료 시간, 예상 비용, 이동 수단을 포함해주세요.`;
}
