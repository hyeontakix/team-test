import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const destinations = sqliteTable("destinations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  avgBudgetPerDay: integer("avg_budget_per_day").notNull(),
  tags: text("tags").notNull(),
  imageUrl: text("image_url"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const spots = sqliteTable("spots", {
  id: text("id").primaryKey(),
  destinationId: text("destination_id")
    .notNull()
    .references(() => destinations.id),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  address: text("address"),
  priceRange: text("price_range").notNull(),
  rating: real("rating"),
  stayDurationMin: integer("stay_duration_min").notNull(),
  tags: text("tags").notNull(),
  imageUrl: text("image_url"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  openingHours: text("opening_hours"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const plans = sqliteTable("plans", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  title: text("title").notNull(),
  destinationId: text("destination_id").references(() => destinations.id),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  travelers: integer("travelers").notNull().default(2),
  totalBudget: integer("total_budget"),
  status: text("status").notNull().default("draft"),
  preferences: text("preferences"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

export const planItems = sqliteTable("plan_items", {
  id: text("id").primaryKey(),
  planId: text("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "cascade" }),
  spotId: text("spot_id").references(() => spots.id),
  dayNumber: integer("day_number").notNull(),
  orderInDay: integer("order_in_day").notNull(),
  spotName: text("spot_name").notNull(),
  spotType: text("spot_type").notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  estimatedCost: integer("estimated_cost"),
  transportMode: text("transport_mode"),
  note: text("note"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const aiCache = sqliteTable("ai_cache", {
  id: text("id").primaryKey(),
  requestHash: text("request_hash").notNull().unique(),
  requestType: text("request_type").notNull(),
  response: text("response").notNull(),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  expiresAt: text("expires_at").notNull(),
});
