import { describe, it, expect } from "vitest";
import { generateFallbackPlan } from "./fallback";

const mockSpots = [
  {
    name: "경복궁",
    type: "관광지",
    description: "조선시대 대표 궁궐",
    priceRange: "저렴",
    stayDurationMin: 120,
  },
  {
    name: "북촌한옥마을",
    type: "관광지",
    description: "전통 한옥 거리",
    priceRange: "무료",
    stayDurationMin: 90,
  },
  {
    name: "광장시장",
    type: "맛집",
    description: "전통 시장 먹거리",
    priceRange: "저렴",
    stayDurationMin: 60,
  },
  {
    name: "을지로 맛집",
    type: "맛집",
    description: "을지로 골목 맛집",
    priceRange: "보통",
    stayDurationMin: 60,
  },
  {
    name: "익선동 카페",
    type: "카페",
    description: "레트로 감성 카페",
    priceRange: "보통",
    stayDurationMin: 45,
  },
];

describe("generateFallbackPlan", () => {
  it("generates a plan for a 2-day trip", () => {
    const result = generateFallbackPlan({
      destinationName: "서울",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-02",
      travelers: 2,
    });

    expect(result.title).toContain("서울");
    expect(result.title).toContain("1박 2일");
    expect(result.summary).toBeTruthy();
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.totalEstimatedCost).toBeGreaterThan(0);
    expect(result.tips).toBeDefined();
    expect(result.tips!.length).toBeGreaterThan(0);
  });

  it("generates items for each day", () => {
    const result = generateFallbackPlan({
      destinationName: "제주",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-03",
      travelers: 2,
    });

    const day1Items = result.items.filter((i) => i.dayNumber === 1);
    const day2Items = result.items.filter((i) => i.dayNumber === 2);
    const day3Items = result.items.filter((i) => i.dayNumber === 3);

    expect(day1Items.length).toBeGreaterThan(0);
    expect(day2Items.length).toBeGreaterThan(0);
    expect(day3Items.length).toBeGreaterThan(0);
  });

  it("scales costs by number of travelers", () => {
    const result1 = generateFallbackPlan({
      destinationName: "서울",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-01",
      travelers: 1,
    });
    const result2 = generateFallbackPlan({
      destinationName: "서울",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-01",
      travelers: 2,
    });

    expect(result2.totalEstimatedCost).toBe(result1.totalEstimatedCost * 2);
  });

  it("handles empty spots list", () => {
    const result = generateFallbackPlan({
      destinationName: "서울",
      spots: [],
      startDate: "2025-03-01",
      endDate: "2025-03-01",
      travelers: 2,
    });

    expect(result.title).toContain("서울");
    expect(result.items).toBeDefined();
  });

  it("includes required fields in each item", () => {
    const result = generateFallbackPlan({
      destinationName: "서울",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-01",
      travelers: 2,
    });

    for (const item of result.items) {
      expect(item.dayNumber).toBeDefined();
      expect(item.orderInDay).toBeDefined();
      expect(item.spotName).toBeTruthy();
      expect(item.spotType).toBeTruthy();
      expect(item.startTime).toMatch(/^\d{2}:\d{2}$/);
      expect(item.endTime).toMatch(/^\d{2}:\d{2}$/);
      expect(typeof item.estimatedCost).toBe("number");
    }
  });

  it("generates 1 day for same start and end date", () => {
    const result = generateFallbackPlan({
      destinationName: "서울",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-01",
      travelers: 1,
    });

    const dayNumbers = [...new Set(result.items.map((i) => i.dayNumber))];
    expect(dayNumbers).toEqual([1]);
    expect(result.title).toContain("0박 1일");
  });

  it("includes tips in the response", () => {
    const result = generateFallbackPlan({
      destinationName: "부산",
      spots: mockSpots,
      startDate: "2025-03-01",
      endDate: "2025-03-02",
      travelers: 2,
    });

    expect(result.tips).toBeDefined();
    expect(result.tips!.some((tip) => tip.includes("부산"))).toBe(true);
  });
});
