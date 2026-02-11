import { test, expect } from "@playwright/test";

test.describe("네비게이션", () => {
  test("네비게이션 링크 4개가 표시된다", async ({ page }) => {
    await page.goto("/");

    const nav = page.locator("nav");
    await expect(nav.getByRole("link", { name: "홈" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "여행 추천" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "여행지 탐색" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "내 일정" })).toBeVisible();
  });

  test("활성 링크가 하이라이트된다", async ({ page }) => {
    await page.goto("/");

    const nav = page.locator("nav");
    const homeLink = nav.getByRole("link", { name: "홈" });
    await expect(homeLink).toHaveClass(/bg-primary/);

    await page.goto("/destinations");

    const destinationsLink = nav.getByRole("link", { name: "여행지 탐색" });
    await expect(destinationsLink).toHaveClass(/bg-primary/);
  });

  test("각 링크 클릭 시 정상 이동한다", async ({ page }) => {
    await page.goto("/");

    const nav = page.locator("nav");

    await nav.getByRole("link", { name: "여행 추천" }).click();
    await expect(page).toHaveURL(/\/recommend/);

    await nav.getByRole("link", { name: "여행지 탐색" }).click();
    await expect(page).toHaveURL(/\/destinations/);

    await nav.getByRole("link", { name: "내 일정" }).click();
    await expect(page).toHaveURL(/\/my\/plans/);

    await nav.getByRole("link", { name: "홈" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
