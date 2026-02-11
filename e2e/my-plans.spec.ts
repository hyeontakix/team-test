import { test, expect } from "@playwright/test";
import { waitForLoaded, createPlanViaAPI, deletePlanViaAPI } from "./helpers";

test.describe("내 여행 일정 페이지", () => {
  let planId: string;

  test.afterEach(async ({ page }) => {
    if (planId) {
      await deletePlanViaAPI(page, planId);
      planId = "";
    }
  });

  test("빈 상태 표시", async ({ page }) => {
    await page.goto("/my/plans");
    await waitForLoaded(page);

    // Delete all existing plans first to ensure empty state
    page.on("dialog", (dialog) => dialog.accept());
    const deleteButtons = page.getByRole("button", { name: "삭제" });
    const count = await deleteButtons.count();
    for (let i = count - 1; i >= 0; i--) {
      await deleteButtons.nth(i).click();
      await page.waitForTimeout(300);
    }

    // Verify empty state
    await expect(page.getByRole("heading", { name: "아직 일정이 없습니다" })).toBeVisible();
    await expect(
      page.getByText("AI와 함께 첫 여행 일정을 만들어보세요!")
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "여행지 추천 받기" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "직접 일정 만들기" })
    ).toBeVisible();
  });

  test("플랜이 있을 때 카드 목록 표시", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto("/my/plans");
    await waitForLoaded(page);

    // Verify plan card is visible with expected content
    await expect(page.getByText("제주도 여행")).toBeVisible();
    await expect(page.getByText("초안")).toBeVisible();

    // Verify date and travelers meta info is present
    const metaInfo = page.locator("text=/\\d{4}-\\d{2}-\\d{2}.*~.*\\d{4}-\\d{2}-\\d{2}.*\\|.*명/");
    await expect(metaInfo).toBeVisible();
  });

  test("카드 클릭으로 상세 이동", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto("/my/plans");
    await waitForLoaded(page);

    // Click the plan title link
    await page.getByRole("link", { name: "제주도 여행" }).click();

    // Verify navigation to plan detail page
    await expect(page).toHaveURL(new RegExp(`/plan/${planId}`));
  });

  test("삭제 후 목록에서 제거", async ({ page }) => {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    await page.goto("/my/plans");
    await waitForLoaded(page);

    // Verify plan is visible
    await expect(page.getByText("제주도 여행")).toBeVisible();

    // Accept the confirm dialog
    page.on("dialog", (dialog) => dialog.accept());

    // Click delete button
    await page.getByRole("button", { name: "삭제" }).click();

    // Verify plan is removed from the list
    await expect(page.getByText("제주도 여행")).not.toBeVisible();

    // Mark planId as cleaned up so afterEach doesn't try to delete again
    planId = "";
  });

  test("'새 일정 만들기' 클릭", async ({ page }) => {
    await page.goto("/my/plans");
    await waitForLoaded(page);

    // Click "새 일정 만들기" link
    await page.getByRole("link", { name: "새 일정 만들기" }).click();

    // Verify navigation to plan creation page
    await expect(page).toHaveURL(/\/plan$/);
  });
});
