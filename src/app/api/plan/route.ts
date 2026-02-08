import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { planCreateSchema } from "@/types";
import { getSessionId } from "@/lib/session";
import {
  createPlan,
  getPlansBySession,
  getPlanWithItems,
  deletePlan,
  updatePlanTitle,
} from "@/lib/db/queries/plans";
import { getDestinationById } from "@/lib/db/queries/destinations";

const planUpdateSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(100),
});

export async function GET(request: NextRequest) {
  try {
    const sessionId = await getSessionId();
    const { searchParams } = new URL(request.url);

    const planId = searchParams.get("id");
    if (planId) {
      const plan = getPlanWithItems(planId);
      if (!plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }
      // Verify session ownership
      if (plan.sessionId !== sessionId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      return NextResponse.json(plan);
    }

    // List all plans for session
    const plans = getPlansBySession(sessionId);
    return NextResponse.json(plans);
  } catch (error) {
    console.error("Plan GET error:", error);
    return NextResponse.json(
      { error: "일정 조회 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionId = await getSessionId();
    const body = await request.json();
    const params = planCreateSchema.parse(body);

    const destination = getDestinationById(params.destinationId);
    if (!destination) {
      return NextResponse.json(
        { error: "Destination not found" },
        { status: 404 }
      );
    }

    const plan = createPlan({
      sessionId,
      title: `${destination.name} 여행`,
      destinationId: params.destinationId,
      startDate: params.startDate,
      endDate: params.endDate,
      travelers: params.travelers,
      totalBudget: params.totalBudget,
      preferences: params.preferences,
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Plan create error:", error);
    return NextResponse.json(
      { error: "일정 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sessionId = await getSessionId();
    const body = await request.json();
    const parsed = planUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.issues },
        { status: 400 }
      );
    }
    const { id, title } = parsed.data;

    const plan = getPlanWithItems(id);
    if (!plan || plan.sessionId !== sessionId) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    updatePlanTitle(id, title);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Plan PATCH error:", error);
    return NextResponse.json(
      { error: "수정 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionId = await getSessionId();
    const { searchParams } = new URL(request.url);
    const planId = searchParams.get("id");

    if (!planId) {
      return NextResponse.json(
        { error: "Plan ID required" },
        { status: 400 }
      );
    }

    const plan = getPlanWithItems(planId);
    if (!plan || plan.sessionId !== sessionId) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    deletePlan(planId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Plan DELETE error:", error);
    return NextResponse.json(
      { error: "삭제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
