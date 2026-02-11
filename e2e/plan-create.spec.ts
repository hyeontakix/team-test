import { test, expect } from "@playwright/test";
import { waitForLoaded, deletePlanViaAPI } from "./helpers";

test.describe("여행 일정 생성 페이지", () => {
  const createdPlanIds: string[] = [];

  test.afterEach(async ({ page }) => {
    for (const id of createdPlanIds) {
      try {
        await deletePlanViaAPI(page, id);
      } catch {
        // ignore cleanup errors
      }
    }
    createdPlanIds.length = 0;
  });

  test("폼이 표시되고 여행지 10개 옵션이 로드된다", async ({ page }) => {
    await page.goto("/plan");
    await waitForLoaded(page);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "새 여행 일정 만들기"
    );

    const destinationSelect = page.locator("select").first();
    await expect(destinationSelect.locator("option")).toHaveCount(11, {
      timeout: 10000,
    });
  });

  test("쿼리 파라미터로 여행지 사전 선택", async ({ page }) => {
    await page.goto("/plan?dest=dest-jeju");

    const destinationSelect = page.locator("select").first();
    await expect(destinationSelect.locator("option")).toHaveCount(11, {
      timeout: 10000,
    });

    await expect(destinationSelect).toHaveValue("dest-jeju");
  });

  test("여행지 미선택 시 버튼 비활성화", async ({ page }) => {
    await page.goto("/plan");
    await waitForLoaded(page);

    const submitButton = page.getByRole("button", { name: "일정 생성하기" });
    await expect(submitButton).toBeDisabled();
  });

  test("여행지 선택 후 제출하면 상세 페이지로 이동", async ({ page }) => {
    await page.goto("/plan");

    const destinationSelect = page.locator("select").first();
    await expect(destinationSelect.locator("option")).toHaveCount(11, {
      timeout: 10000,
    });

    await destinationSelect.selectOption("dest-jeju");

    const submitButton = page.getByRole("button", { name: "일정 생성하기" });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await page.waitForURL(/\/plan\/[a-zA-Z0-9_-]+$/, { timeout: 10000 });

    const url = page.url();
    const match = url.match(/\/plan\/([a-zA-Z0-9_-]+)$/);
    if (match) {
      createdPlanIds.push(match[1]);
    }
  });

  test("모든 필드 채운 상태로 제출", async ({ page }) => {
    await page.goto("/plan");

    const destinationSelect = page.locator("select").first();
    await expect(destinationSelect.locator("option")).toHaveCount(11, {
      timeout: 10000,
    });

    await destinationSelect.selectOption("dest-busan");

    const budgetInput = page.locator('input[type="number"][placeholder="예: 500000"]');
    await budgetInput.fill("500000");

    const styleSelect = page.locator("select").nth(1);
    await styleSelect.selectOption("힐링");

    const submitButton = page.getByRole("button", { name: "일정 생성하기" });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await page.waitForURL(/\/plan\/[a-zA-Z0-9_-]+$/, { timeout: 10000 });

    const url = page.url();
    const match = url.match(/\/plan\/([a-zA-Z0-9_-]+)$/);
    if (match) {
      createdPlanIds.push(match[1]);
    }
  });
});
