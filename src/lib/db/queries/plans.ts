import { db, schema } from "..";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export function createPlan(data: {
  sessionId: string;
  title: string;
  destinationId?: string;
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget?: number;
  preferences?: Record<string, unknown>;
}) {
  const id = nanoid();
  const now = new Date().toISOString();

  db.insert(schema.plans)
    .values({
      id,
      sessionId: data.sessionId,
      title: data.title,
      destinationId: data.destinationId ?? null,
      startDate: data.startDate,
      endDate: data.endDate,
      travelers: data.travelers,
      totalBudget: data.totalBudget ?? null,
      status: "draft",
      preferences: data.preferences ? JSON.stringify(data.preferences) : null,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return getPlanById(id);
}

export function getPlanById(id: string) {
  return db.select().from(schema.plans).where(eq(schema.plans.id, id)).get();
}

export function getPlansBySession(sessionId: string) {
  return db
    .select()
    .from(schema.plans)
    .where(eq(schema.plans.sessionId, sessionId))
    .orderBy(desc(schema.plans.createdAt))
    .all();
}

export function updatePlanStatus(id: string, status: string) {
  db.update(schema.plans)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(schema.plans.id, id))
    .run();
}

export function updatePlanTitle(id: string, title: string) {
  db.update(schema.plans)
    .set({ title, updatedAt: new Date().toISOString() })
    .where(eq(schema.plans.id, id))
    .run();
}

export function deletePlan(id: string) {
  // plan_items will be cascade deleted
  db.delete(schema.plans).where(eq(schema.plans.id, id)).run();
}

// --- Plan Items ---

export function addPlanItems(
  planId: string,
  items: {
    spotId?: string;
    dayNumber: number;
    orderInDay: number;
    spotName: string;
    spotType: string;
    startTime?: string;
    endTime?: string;
    estimatedCost?: number;
    transportMode?: string;
    note?: string;
  }[]
) {
  db.transaction((tx) => {
    for (const item of items) {
      tx.insert(schema.planItems)
        .values({
          id: nanoid(),
          planId,
          spotId: item.spotId ?? null,
          dayNumber: item.dayNumber,
          orderInDay: item.orderInDay,
          spotName: item.spotName,
          spotType: item.spotType,
          startTime: item.startTime ?? null,
          endTime: item.endTime ?? null,
          estimatedCost: item.estimatedCost ?? null,
          transportMode: item.transportMode ?? null,
          note: item.note ?? null,
        })
        .run();
    }
  });
}

export function getPlanItems(planId: string) {
  return db
    .select()
    .from(schema.planItems)
    .where(eq(schema.planItems.planId, planId))
    .orderBy(schema.planItems.dayNumber, schema.planItems.orderInDay)
    .all();
}

export function deletePlanItems(planId: string) {
  db.delete(schema.planItems)
    .where(eq(schema.planItems.planId, planId))
    .run();
}

export function getPlanWithItems(id: string) {
  const plan = getPlanById(id);
  if (!plan) return null;

  const items = getPlanItems(id);
  return { ...plan, items };
}

export function updatePlanItem(
  itemId: string,
  data: Partial<{
    spotName: string;
    spotType: string;
    startTime: string;
    endTime: string;
    estimatedCost: number;
    transportMode: string;
    note: string;
    orderInDay: number;
  }>
) {
  db.update(schema.planItems)
    .set(data)
    .where(eq(schema.planItems.id, itemId))
    .run();
}
