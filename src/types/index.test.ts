import { describe, it, expect } from "vitest";
import {
  recommendRequestSchema,
  planCreateSchema,
  aiRecommendationSchema,
  aiPlanResponseSchema,
  aiPlanItemSchema,
} from "./index";

describe("recommendRequestSchema", () => {
  it("parses valid request with all fields", () => {
    const input = {
      region: "수도권",
      category: "도시",
      budgetPerDay: 100000,
      travelers: 3,
      tags: ["역사", "자연"],
    };
    const result = recommendRequestSchema.parse(input);
    expect(result.region).toBe("수도권");
    expect(result.travelers).toBe(3);
    expect(result.tags).toEqual(["역사", "자연"]);
  });

  it("defaults travelers to 2", () => {
    const result = recommendRequestSchema.parse({});
    expect(result.travelers).toBe(2);
  });

  it("accepts empty object (all fields optional)", () => {
    expect(() => recommendRequestSchema.parse({})).not.toThrow();
  });

  it("rejects negative budget", () => {
    expect(() =>
      recommendRequestSchema.parse({ budgetPerDay: -1000 })
    ).toThrow();
  });

  it("rejects travelers over 20", () => {
    expect(() =>
      recommendRequestSchema.parse({ travelers: 21 })
    ).toThrow();
  });

  it("rejects travelers of 0", () => {
    expect(() =>
      recommendRequestSchema.parse({ travelers: 0 })
    ).toThrow();
  });

  it("rejects non-integer budget", () => {
    expect(() =>
      recommendRequestSchema.parse({ budgetPerDay: 100.5 })
    ).toThrow();
  });
});

describe("planCreateSchema", () => {
  const validInput = {
    destinationId: "dest-1",
    startDate: "2025-03-01",
    endDate: "2025-03-03",
    travelers: 2,
  };

  it("parses valid input", () => {
    const result = planCreateSchema.parse(validInput);
    expect(result.destinationId).toBe("dest-1");
    expect(result.startDate).toBe("2025-03-01");
  });

  it("defaults travelers to 2", () => {
    const { travelers, ...rest } = validInput;
    const result = planCreateSchema.parse(rest);
    expect(result.travelers).toBe(2);
  });

  it("rejects invalid date format", () => {
    expect(() =>
      planCreateSchema.parse({ ...validInput, startDate: "03/01/2025" })
    ).toThrow();
  });

  it("rejects missing destinationId", () => {
    const { destinationId, ...rest } = validInput;
    expect(() => planCreateSchema.parse(rest)).toThrow();
  });

  it("accepts optional preferences", () => {
    const result = planCreateSchema.parse({
      ...validInput,
      preferences: {
        style: "활동적",
        pace: "여유로운",
        mustVisit: ["경복궁"],
      },
    });
    expect(result.preferences?.style).toBe("활동적");
  });

  it("accepts optional totalBudget", () => {
    const result = planCreateSchema.parse({
      ...validInput,
      totalBudget: 500000,
    });
    expect(result.totalBudget).toBe(500000);
  });

  it("rejects negative totalBudget", () => {
    expect(() =>
      planCreateSchema.parse({ ...validInput, totalBudget: -100 })
    ).toThrow();
  });
});

describe("aiRecommendationSchema", () => {
  it("parses valid recommendation", () => {
    const input = {
      recommendations: [
        {
          destinationId: "dest-1",
          reason: "서울은 역사와 현대가 공존하는 도시입니다.",
          highlights: ["경복궁", "남산타워", "홍대"],
          estimatedDailyBudget: 100000,
        },
      ],
    };
    const result = aiRecommendationSchema.parse(input);
    expect(result.recommendations.length).toBe(1);
    expect(result.recommendations[0].destinationId).toBe("dest-1");
  });

  it("accepts empty recommendations array", () => {
    const result = aiRecommendationSchema.parse({ recommendations: [] });
    expect(result.recommendations).toEqual([]);
  });

  it("rejects missing recommendations field", () => {
    expect(() => aiRecommendationSchema.parse({})).toThrow();
  });
});

describe("aiPlanItemSchema", () => {
  it("parses valid plan item", () => {
    const input = {
      dayNumber: 1,
      orderInDay: 1,
      spotName: "경복궁",
      spotType: "관광지",
      startTime: "09:00",
      endTime: "11:00",
      estimatedCost: 5000,
    };
    const result = aiPlanItemSchema.parse(input);
    expect(result.spotName).toBe("경복궁");
  });

  it("accepts optional transportMode and note", () => {
    const input = {
      dayNumber: 1,
      orderInDay: 1,
      spotName: "경복궁",
      spotType: "관광지",
      startTime: "09:00",
      endTime: "11:00",
      estimatedCost: 5000,
      transportMode: "도보",
      note: "한복 체험 추천",
    };
    const result = aiPlanItemSchema.parse(input);
    expect(result.transportMode).toBe("도보");
    expect(result.note).toBe("한복 체험 추천");
  });
});

describe("aiPlanResponseSchema", () => {
  it("parses valid plan response", () => {
    const input = {
      title: "서울 2박 3일 여행",
      summary: "서울의 주요 관광지를 둘러봅니다.",
      items: [
        {
          dayNumber: 1,
          orderInDay: 1,
          spotName: "경복궁",
          spotType: "관광지",
          startTime: "09:00",
          endTime: "11:00",
          estimatedCost: 5000,
        },
      ],
      totalEstimatedCost: 300000,
      tips: ["한복 입고 가면 무료입장!"],
    };
    const result = aiPlanResponseSchema.parse(input);
    expect(result.title).toBe("서울 2박 3일 여행");
    expect(result.items.length).toBe(1);
  });

  it("accepts optional tips", () => {
    const input = {
      title: "서울 여행",
      summary: "요약",
      items: [],
      totalEstimatedCost: 0,
    };
    expect(() => aiPlanResponseSchema.parse(input)).not.toThrow();
  });

  it("rejects missing title", () => {
    const input = {
      summary: "요약",
      items: [],
      totalEstimatedCost: 0,
    };
    expect(() => aiPlanResponseSchema.parse(input)).toThrow();
  });
});
