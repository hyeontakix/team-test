import { describe, it, expect } from "vitest";
import { buildRecommendPrompt, RECOMMEND_SYSTEM_PROMPT } from "./recommend";

describe("RECOMMEND_SYSTEM_PROMPT", () => {
  it("instructs AI to respond in JSON", () => {
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("JSON");
  });

  it("instructs AI to respond in Korean", () => {
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("Korean");
  });

  it("defines the expected response format", () => {
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("recommendations");
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("destinationId");
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("reason");
    expect(RECOMMEND_SYSTEM_PROMPT).toContain("highlights");
  });
});

describe("buildRecommendPrompt", () => {
  const candidates = [
    {
      id: "dest-1",
      name: "서울",
      region: "수도권",
      description: "대한민국의 수도",
      category: "도시",
      avgBudgetPerDay: 100000,
      tags: '["역사", "쇼핑"]',
    },
    {
      id: "dest-2",
      name: "제주도",
      region: "제주",
      description: "한국의 대표 관광지",
      category: "자연",
      avgBudgetPerDay: 80000,
      tags: '["자연", "해변"]',
    },
  ];

  it("includes candidate information", () => {
    const prompt = buildRecommendPrompt({ candidates, travelers: 2 });
    expect(prompt).toContain("서울");
    expect(prompt).toContain("제주도");
    expect(prompt).toContain("dest-1");
    expect(prompt).toContain("dest-2");
  });

  it("includes traveler count", () => {
    const prompt = buildRecommendPrompt({ candidates, travelers: 4 });
    expect(prompt).toContain("4명");
  });

  it("includes budget when provided", () => {
    const prompt = buildRecommendPrompt({
      candidates,
      travelers: 2,
      budgetPerDay: 100000,
    });
    expect(prompt).toContain("100,000원");
  });

  it("shows no budget limit when budget is not provided", () => {
    const prompt = buildRecommendPrompt({ candidates, travelers: 2 });
    expect(prompt).toContain("제한 없음");
  });

  it("includes tags when provided", () => {
    const prompt = buildRecommendPrompt({
      candidates,
      travelers: 2,
      tags: ["역사", "자연"],
    });
    expect(prompt).toContain("역사");
    expect(prompt).toContain("자연");
  });

  it("includes region when provided", () => {
    const prompt = buildRecommendPrompt({
      candidates,
      travelers: 2,
      region: "수도권",
    });
    expect(prompt).toContain("수도권");
  });
});
