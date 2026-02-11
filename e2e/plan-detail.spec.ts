import { test, expect } from "@playwright/test";
import { waitForLoaded, createPlanViaAPI, deletePlanViaAPI } from "./helpers";

test.describe("여행 일정 상세 페이지", () => {
  let planId: string;

  test.afterEach(async ({ page }) => {
    if (planId) {
      try {
        await deletePlanViaAPI(page, planId);
      } catch {
        // ignore cleanup errors
      }
      planId = "";
    }
  });

  test("플랜 헤더 정보가 표시된다", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "제주도 여행"
    );

    await expect(page.getByText(/\d{4}-\d{2}-\d{2}.*~.*\d{4}-\d{2}-\d{2}.*\|.*\d+명/)).toBeVisible();
  });

  test("초안 상태에서 AI 생성 버튼이 표시된다", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await expect(
      page.getByText("AI로 일정을 자동 생성하세요")
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: "AI 일정 생성하기" })
    ).toBeVisible();
  });

  test("AI 일정 생성 클릭 → fallback 생성 완료", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await page.getByRole("button", { name: "AI 일정 생성하기" }).click();

    await expect(
      page.getByText("일정이 성공적으로 생성되었습니다!")
    ).toBeVisible({ timeout: 30000 });

    await expect(page.getByText("총 일정 수")).toBeVisible();
    await expect(page.getByText("예상 총비용")).toBeVisible();
    await expect(page.getByText("여행 기간")).toBeVisible();
  });

  test("생성 완료 후 수정 링크가 표시된다", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await page.getByRole("button", { name: "AI 일정 생성하기" }).click();

    await expect(
      page.getByText("일정이 성공적으로 생성되었습니다!")
    ).toBeVisible({ timeout: 30000 });

    const editLink = page.getByRole("link", { name: "수정" });
    await expect(editLink).toBeVisible();
    await expect(editLink).toHaveAttribute(
      "href",
      `/plan/${planId}/edit`
    );
  });

  test("생성 후 타임라인이 표시된다", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await page.getByRole("button", { name: "AI 일정 생성하기" }).click();

    await expect(
      page.getByText("일정이 성공적으로 생성되었습니다!")
    ).toBeVisible({ timeout: 30000 });

    await expect(page.getByText("Day 1")).toBeVisible();
  });

  test("삭제 → 확인 → /my/plans 리다이렉트", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    page.on("dialog", (dialog) => dialog.accept());

    await page.getByRole("button", { name: "삭제" }).click();

    await page.waitForURL(/\/my\/plans/, { timeout: 10000 });

    // Plan was deleted, no need for afterEach cleanup
    planId = "";
  });

  test("존재하지 않는 planId → 에러 메시지", async ({ page }) => {
    await page.goto("/plan/nonexistent-plan-id");
    await waitForLoaded(page);

    await expect(
      page.getByText("일정을 찾을 수 없습니다.")
    ).toBeVisible();

    const backLink = page.getByRole("link", {
      name: "내 일정으로 돌아가기",
    });
    await expect(backLink).toBeVisible();

    // No plan to clean up
    planId = "";
  });
});
