import type { AIPlanResponse } from "@/types";

type SpotInfo = {
  name: string;
  type: string;
  description: string;
  priceRange: string;
  stayDurationMin: number;
};

const priceEstimate: Record<string, number> = {
  무료: 0,
  저렴: 5000,
  보통: 15000,
  비싼: 30000,
};

function fmt(hour: number, min: number = 0): string {
  return `${String(Math.min(hour, 23)).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function generateFallbackPlan(params: {
  destinationName: string;
  spots: SpotInfo[];
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget?: number;
}): AIPlanResponse {
  const dayCount =
    Math.ceil(
      (new Date(params.endDate).getTime() -
        new Date(params.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1;

  const attractions = params.spots.filter((s) => s.type === "관광지");
  const restaurants = params.spots.filter((s) => s.type === "맛집");
  const cafes = params.spots.filter((s) => s.type === "카페" || s.type === "체험");

  const items: AIPlanResponse["items"] = [];
  let totalCost = 0;
  let attractionIdx = 0;

  function addItem(
    day: number, order: number, spot: SpotInfo,
    startH: number, startM: number, transport: string, noteOverride?: string
  ): { endH: number; endM: number } {
    const duration = spot.stayDurationMin;
    const endMin = startM + duration;
    const endH = startH + Math.floor(endMin / 60);
    const endM = endMin % 60;
    const cost = priceEstimate[spot.priceRange] || 10000;
    items.push({
      dayNumber: day,
      orderInDay: order,
      spotName: spot.name,
      spotType: spot.type,
      startTime: fmt(startH, startM),
      endTime: fmt(endH, endM),
      estimatedCost: cost * params.travelers,
      transportMode: transport,
      note: noteOverride || spot.description,
    });
    totalCost += cost * params.travelers;
    return { endH, endM };
  }

  for (let day = 1; day <= dayCount; day++) {
    let order = 1;
    let currentHour = 9;
    let currentMin = 0;

    // Pick lunch/dinner restaurants for this day (offset by day so they rotate)
    const lunchRestIdx = restaurants.length > 0 ? (day - 1) % restaurants.length : -1;
    const dinnerRestIdx = restaurants.length > 1 ? (day) % restaurants.length : lunchRestIdx;

    // Morning attraction
    if (attractions.length > 0) {
      const spot = attractions[attractionIdx % attractions.length];
      attractionIdx++;
      const end = addItem(day, order++, spot, currentHour, currentMin, day === 1 ? "택시" : "렌트카");
      currentHour = end.endH;
      currentMin = end.endM;
    }

    // Lunch
    if (lunchRestIdx >= 0) {
      const lunchHour = Math.max(currentHour, 12);
      const spot = restaurants[lunchRestIdx];
      items.push({
        dayNumber: day,
        orderInDay: order++,
        spotName: spot.name,
        spotType: "맛집",
        startTime: fmt(lunchHour, 0),
        endTime: fmt(lunchHour + 1, 0),
        estimatedCost: 15000 * params.travelers,
        transportMode: "도보",
        note: spot.description,
      });
      totalCost += 15000 * params.travelers;
      currentHour = lunchHour + 1;
      currentMin = 0;
    }

    // Afternoon attraction
    if (attractions.length > 1) {
      const spot = attractions[attractionIdx % attractions.length];
      attractionIdx++;
      const end = addItem(day, order++, spot, currentHour, currentMin, "버스");
      currentHour = end.endH;
      currentMin = end.endM;
    }

    // Cafe break (if available and time allows)
    if (cafes.length > 0 && currentHour < 17) {
      const spot = cafes[(day - 1) % cafes.length];
      const cafeHour = Math.max(currentHour, 15);
      items.push({
        dayNumber: day,
        orderInDay: order++,
        spotName: spot.name,
        spotType: spot.type,
        startTime: fmt(cafeHour, 30),
        endTime: fmt(cafeHour + 1, 0),
        estimatedCost: 6000 * params.travelers,
        transportMode: "도보",
        note: "카페에서 휴식",
      });
      totalCost += 6000 * params.travelers;
      currentHour = cafeHour + 1;
    }

    // Dinner
    if (dinnerRestIdx >= 0) {
      const dinnerHour = Math.max(currentHour, 18);
      const spot = restaurants[dinnerRestIdx];
      items.push({
        dayNumber: day,
        orderInDay: order++,
        spotName: spot.name,
        spotType: "맛집",
        startTime: fmt(dinnerHour, 0),
        endTime: fmt(dinnerHour + 1, 30),
        estimatedCost: 20000 * params.travelers,
        transportMode: "택시",
        note: "저녁 식사",
      });
      totalCost += 20000 * params.travelers;
    }
  }

  return {
    title: `${params.destinationName} ${dayCount - 1}박 ${dayCount}일 여행`,
    summary: `${params.destinationName}의 주요 관광지와 맛집을 ${dayCount}일 동안 둘러보는 일정입니다. 여유로운 페이스로 구성되어 있습니다.`,
    items,
    totalEstimatedCost: totalCost,
    tips: [
      "현지 교통편은 미리 확인해주세요.",
      "날씨에 따라 일정이 변경될 수 있습니다.",
      `${params.destinationName}의 유명 음식은 꼭 맛보세요!`,
    ],
  };
}
