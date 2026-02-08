import { z } from "zod/v4";

// --- Request Schemas ---

export const recommendRequestSchema = z.object({
  region: z.string().optional(),
  category: z.string().optional(),
  budgetPerDay: z.number().int().positive().optional(),
  travelers: z.number().int().min(1).max(20).default(2),
  tags: z.array(z.string()).optional(),
});
export type RecommendRequest = z.infer<typeof recommendRequestSchema>;

export const planCreateSchema = z
  .object({
    destinationId: z.string(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    travelers: z.number().int().min(1).max(20).default(2),
    totalBudget: z.number().int().positive().optional(),
    preferences: z
      .object({
        style: z.string().optional(),
        pace: z.string().optional(),
        mustVisit: z.array(z.string()).optional(),
      })
      .optional(),
  })
  .refine((data) => data.startDate <= data.endDate, {
    message: "시작일은 종료일 이전이어야 합니다",
  });
export type PlanCreateRequest = z.infer<typeof planCreateSchema>;

// --- AI Response Schemas ---

export const aiRecommendationSchema = z.object({
  recommendations: z.array(
    z.object({
      destinationId: z.string(),
      reason: z.string(),
      highlights: z.array(z.string()),
      estimatedDailyBudget: z.number(),
    })
  ),
});
export type AIRecommendation = z.infer<typeof aiRecommendationSchema>;

export const aiPlanItemSchema = z.object({
  dayNumber: z.number().int(),
  orderInDay: z.number().int(),
  spotName: z.string(),
  spotType: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  estimatedCost: z.number().int(),
  transportMode: z.string().optional(),
  note: z.string().optional(),
});

export const aiPlanResponseSchema = z.object({
  title: z.string(),
  summary: z.string(),
  items: z.array(aiPlanItemSchema),
  totalEstimatedCost: z.number().int(),
  tips: z.array(z.string()).optional(),
});
export type AIPlanResponse = z.infer<typeof aiPlanResponseSchema>;

// --- UI Types ---

export type Destination = {
  id: string;
  name: string;
  region: string;
  description: string;
  category: string;
  avgBudgetPerDay: number;
  tags: string[];
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type Spot = {
  id: string;
  destinationId: string;
  name: string;
  type: string;
  description: string;
  address: string | null;
  priceRange: string;
  rating: number | null;
  stayDurationMin: number;
  tags: string[];
  imageUrl: string | null;
};

export type Plan = {
  id: string;
  title: string;
  destinationId: string | null;
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget: number | null;
  status: string;
  preferences: Record<string, unknown> | null;
  createdAt: string;
};

export type PlanItem = {
  id: string;
  planId: string;
  spotId: string | null;
  dayNumber: number;
  orderInDay: number;
  spotName: string;
  spotType: string;
  startTime: string | null;
  endTime: string | null;
  estimatedCost: number | null;
  transportMode: string | null;
  note: string | null;
};

export type PlanWithItems = Plan & {
  sessionId: string;
  items: PlanItem[];
};

export type Recommendation = {
  destinationId: string;
  reason: string;
  highlights: string[];
  estimatedDailyBudget: number;
  destination: Destination | null;
};
