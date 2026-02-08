import { describe, it, expect } from "vitest";
import { buildPlanPrompt, PLAN_SYSTEM_PROMPT } from "./plan";

describe("PLAN_SYSTEM_PROMPT", () => {
  it("instructs AI to respond in JSON", () => {
    expect(PLAN_SYSTEM_PROMPT).toContain("JSON");
  });

  it("instructs AI to respond in Korean", () => {
    expect(PLAN_SYSTEM_PROMPT).toContain("Korean");
  });

  it("defines the expected response format with required fields", () => {
    expect(PLAN_SYSTEM_PROMPT).toContain("title");
    expect(PLAN_SYSTEM_PROMPT).toContain("summary");
    expect(PLAN_SYSTEM_PROMPT).toContain("items");
    expect(PLAN_SYSTEM_PROMPT).toContain("dayNumber");
    expect(PLAN_SYSTEM_PROMPT).toContain("spotName");
    expect(PLAN_SYSTEM_PROMPT).toContain("estimatedCost");
    expect(PLAN_SYSTEM_PROMPT).toContain("totalEstimatedCost");
  });
});

describe("buildPlanPrompt", () => {
  const baseParams = {
    destination: {
      name: "서울",
      region: "수도권",
      description: "대한민국의 수도",
    },
    spots: [
      {
        name: "경복궁",
        type: "관광지",
        description: "조선 궁궐",
        priceRange: "저렴",
        stayDurationMin: 120,
        tags: '["역사", "문화"]',
      },
    ],
    startDate: "2025-03-01",
    endDate: "2025-03-03",
    travelers: 2,
  };

  it("includes destination info", () => {
    const prompt = buildPlanPrompt(baseParams);
    expect(prompt).toContain("서울");
    expect(prompt).toContain("수도권");
  });

  it("calculates day count correctly", () => {
    const prompt = buildPlanPrompt(baseParams);
    // 2025-03-01 to 2025-03-03 = 2 nights, 3 days
    expect(prompt).toContain("2박 3일");
  });

  it("includes spot information", () => {
    const prompt = buildPlanPrompt(baseParams);
    expect(prompt).toContain("경복궁");
    expect(prompt).toContain("관광지");
    expect(prompt).toContain("120분");
  });

  it("includes traveler count", () => {
    const prompt = buildPlanPrompt({ ...baseParams, travelers: 4 });
    expect(prompt).toContain("4명");
  });

  it("includes budget when provided", () => {
    const prompt = buildPlanPrompt({
      ...baseParams,
      totalBudget: 500000,
    });
    expect(prompt).toContain("500,000원");
  });

  it("shows no budget limit when not provided", () => {
    const prompt = buildPlanPrompt(baseParams);
    expect(prompt).toContain("제한 없음");
  });

  it("includes preferences when provided", () => {
    const prompt = buildPlanPrompt({
      ...baseParams,
      preferences: {
        style: "활동적",
        pace: "빠른",
        mustVisit: ["경복궁", "남산타워"],
      },
    });
    expect(prompt).toContain("활동적");
    expect(prompt).toContain("빠른");
    expect(prompt).toContain("남산타워");
  });

  it("handles single day trip", () => {
    const prompt = buildPlanPrompt({
      ...baseParams,
      startDate: "2025-03-01",
      endDate: "2025-03-01",
    });
    expect(prompt).toContain("0박 1일");
  });
});
