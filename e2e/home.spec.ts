import { test, expect } from "@playwright/test";

test.describe("홈 페이지", () => {
  test("히어로 섹션과 타이틀이 표시된다", async ({ page }) => {
    await page.goto("/");

    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("AI 여행 플래너");

    const description = page.getByText("예산, 일정, 취향을 알려주세요");
    await expect(description).toBeVisible();
  });

  test("3개 피처 카드가 표시된다", async ({ page }) => {
    await page.goto("/");

    const featureCards = page.locator("h3");
    await expect(featureCards.filter({ hasText: "맞춤 추천" })).toBeVisible();
    await expect(featureCards.filter({ hasText: "자동 일정" })).toBeVisible();
    await expect(featureCards.filter({ hasText: "AI 수정" })).toBeVisible();
  });

  test("CTA 버튼 클릭 시 이동한다", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "여행 추천 받기" }).click();
    await expect(page).toHaveURL(/\/recommend/);

    await page.goBack();

    await page.getByRole("link", { name: "여행지 둘러보기" }).click();
    await expect(page).toHaveURL(/\/destinations/);
  });
});
