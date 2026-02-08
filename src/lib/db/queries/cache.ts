import { db, schema } from "..";
import { eq, and, gt, lte } from "drizzle-orm";
import { nanoid } from "nanoid";
import crypto from "crypto";

function hashRequest(data: unknown): string {
  const str = JSON.stringify(data, Object.keys(data as object).sort());
  return crypto.createHash("sha256").update(str).digest("hex");
}

// Budget bucketing for better cache hit rates
// e.g., 73000 → 70000, 128000 → 130000
function bucketBudget(budget: number): number {
  if (budget <= 50000) return Math.round(budget / 10000) * 10000;
  if (budget <= 200000) return Math.round(budget / 20000) * 20000;
  return Math.round(budget / 50000) * 50000;
}

export function normalizeForCache(data: Record<string, unknown>): Record<string, unknown> {
  const normalized = { ...data };
  if (typeof normalized.budgetPerDay === "number") {
    normalized.budgetPerDay = bucketBudget(normalized.budgetPerDay as number);
  }
  if (typeof normalized.totalBudget === "number") {
    normalized.totalBudget = bucketBudget(normalized.totalBudget as number);
  }
  return normalized;
}

export function getCachedResponse(
  requestType: string,
  requestData: Record<string, unknown>
): string | null {
  const normalized = normalizeForCache(requestData);
  const hash = hashRequest({ type: requestType, ...normalized });
  const now = new Date().toISOString();

  const cached = db
    .select()
    .from(schema.aiCache)
    .where(
      and(
        eq(schema.aiCache.requestHash, hash),
        gt(schema.aiCache.expiresAt, now)
      )
    )
    .get();

  return cached?.response ?? null;
}

export function setCachedResponse(
  requestType: string,
  requestData: Record<string, unknown>,
  response: string,
  ttlHours: number = 24
): void {
  const normalized = normalizeForCache(requestData);
  const hash = hashRequest({ type: requestType, ...normalized });
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

  // Upsert: delete existing then insert (atomic)
  db.transaction((tx) => {
    tx.delete(schema.aiCache)
      .where(eq(schema.aiCache.requestHash, hash))
      .run();

    tx.insert(schema.aiCache)
      .values({
        id: nanoid(),
        requestHash: hash,
        requestType,
        response,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      })
      .run();
  });
}

export function clearExpiredCache(): void {
  const now = new Date().toISOString();
  db.delete(schema.aiCache)
    .where(lte(schema.aiCache.expiresAt, now))
    .run();
}
