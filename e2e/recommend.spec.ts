import { test, expect } from "@playwright/test";
import { waitForLoaded } from "./helpers";

test.describe("여행지 추천", () => {
  test("추천 폼 구성요소가 표시된다", async ({ page }) => {
    await page.goto("/recommend");
    await waitForLoaded(page);

    // h1 heading
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "여행지 추천"
    );

    // Form elements
    await expect(page.locator("select#region-select")).toBeVisible();
    await expect(page.locator("select#category-select")).toBeVisible();
    await expect(page.locator("input#travelers-input")).toBeVisible();
    await expect(page.locator("input#budget-input")).toBeVisible();

    // Tag buttons (displayed as #tag)
    const tagNames = [
      "#힐링",
      "#맛집",
      "#커플",
      "#가족",
      "#친구",
      "#문화",
      "#해변",
      "#자연",
      "#역사",
      "#쇼핑",
      "#야경",
      "#사진",
    ];
    for (const tag of tagNames) {
      await expect(page.getByRole("button", { name: tag })).toBeVisible();
    }

    // Submit button
    await expect(
      page.getByRole("button", { name: "추천 받기" })
    ).toBeVisible();
  });

  test("기본값으로 제출하면 결과가 표시된다", async ({ page }) => {
    await page.goto("/recommend");
    await waitForLoaded(page);

    await page.getByRole("button", { name: "추천 받기" }).click();

    // Wait for results to appear
    await expect(
      page.getByRole("heading", { name: "추천 결과" })
    ).toBeVisible({ timeout: 15000 });

    // Verify at least 1 recommendation card with rank
    const rankBadges = page.getByText(/^#\d+$/);
    expect(await rankBadges.count()).toBeGreaterThanOrEqual(1);
  });

  test("스타일 태그 토글 동작", async ({ page }) => {
    await page.goto("/recommend");
    await waitForLoaded(page);

    const healingTag = page.getByRole("button", { name: "#힐링" });

    // Initially not pressed
    await expect(healingTag).toHaveAttribute("aria-pressed", "false");

    // Click to activate
    await healingTag.click();
    await expect(healingTag).toHaveAttribute("aria-pressed", "true");

    // Click again to deactivate
    await healingTag.click();
    await expect(healingTag).toHaveAttribute("aria-pressed", "false");
  });

  test("카테고리 필터 적용 후 추천", async ({ page }) => {
    await page.goto("/recommend");
    await waitForLoaded(page);

    // Select 자연 category
    await page.locator("select#category-select").selectOption("자연");

    // Submit form
    await page.getByRole("button", { name: "추천 받기" }).click();

    // Wait for results
    await expect(
      page.getByRole("heading", { name: "추천 결과" })
    ).toBeVisible({ timeout: 15000 });

    // Verify results contain nature destinations
    const resultsSection = page.locator("text=추천 결과").locator("..");
    const pageContent = await page.textContent("body");
    const hasNatureDestination =
      pageContent?.includes("제주도") ||
      pageContent?.includes("속초") ||
      pageContent?.includes("담양");
    expect(hasNatureDestination).toBeTruthy();
  });

  test("추천 결과에서 '일정 만들기' 클릭", async ({ page }) => {
    await page.goto("/recommend");
    await waitForLoaded(page);

    // Submit with default values
    await page.getByRole("button", { name: "추천 받기" }).click();

    // Wait for results
    await expect(
      page.getByRole("heading", { name: "추천 결과" })
    ).toBeVisible({ timeout: 15000 });

    // Click the first "이 여행지로 일정 만들기" button
    const planButtons = page.getByRole("button", {
      name: "이 여행지로 일정 만들기",
    });
    await planButtons.first().click();

    // Wait for navigation to plan page
    await page.waitForURL("**/plan/**", { timeout: 15000 });
    expect(page.url()).toContain("/plan/");
  });
});
