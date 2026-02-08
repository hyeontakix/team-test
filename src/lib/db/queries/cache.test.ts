import { describe, it, expect } from "vitest";
import { normalizeForCache } from "./cache";

describe("normalizeForCache", () => {
  it("buckets budgetPerDay to nearest 10000 for small budgets", () => {
    const result = normalizeForCache({ budgetPerDay: 43000 });
    expect(result.budgetPerDay).toBe(40000);
  });

  it("buckets budgetPerDay to nearest 10000 for budgets up to 50000", () => {
    const result = normalizeForCache({ budgetPerDay: 47000 });
    expect(result.budgetPerDay).toBe(50000);
  });

  it("buckets budgetPerDay to nearest 20000 for mid-range budgets", () => {
    const result = normalizeForCache({ budgetPerDay: 73000 });
    expect(result.budgetPerDay).toBe(80000);
  });

  it("buckets budgetPerDay to nearest 20000 for budgets 50001-200000", () => {
    const result = normalizeForCache({ budgetPerDay: 128000 });
    expect(result.budgetPerDay).toBe(120000);
  });

  it("buckets budgetPerDay to nearest 50000 for large budgets", () => {
    const result = normalizeForCache({ budgetPerDay: 270000 });
    expect(result.budgetPerDay).toBe(250000);
  });

  it("buckets totalBudget similarly", () => {
    const result = normalizeForCache({ totalBudget: 530000 });
    expect(result.totalBudget).toBe(550000);
  });

  it("preserves non-budget fields", () => {
    const result = normalizeForCache({
      destinationId: "dest-1",
      budgetPerDay: 73000,
      travelers: 2,
    });
    expect(result.destinationId).toBe("dest-1");
    expect(result.travelers).toBe(2);
    expect(result.budgetPerDay).toBe(80000);
  });

  it("does not modify data when no budget fields present", () => {
    const input = { destinationId: "dest-1", travelers: 2 };
    const result = normalizeForCache(input);
    expect(result).toEqual(input);
  });

  it("does not modify string budget fields", () => {
    const input = { budgetPerDay: "high" as unknown as number };
    const result = normalizeForCache(input as Record<string, unknown>);
    expect(result.budgetPerDay).toBe("high");
  });

  it("returns a new object (does not mutate input)", () => {
    const input = { budgetPerDay: 73000 };
    const result = normalizeForCache(input);
    expect(result).not.toBe(input);
    expect(input.budgetPerDay).toBe(73000);
  });
});
