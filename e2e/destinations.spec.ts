import { test, expect } from "@playwright/test";
import { waitForLoaded } from "./helpers";

test.describe("여행지 목록", () => {
  test("10개 여행지 카드가 로드된다", async ({ page }) => {
    await page.goto("/destinations");
    await waitForLoaded(page);

    const cards = page.locator('a[href^="/destinations/dest-"]');
    await expect(cards).toHaveCount(10);
  });

  test("자연 카테고리 필터", async ({ page }) => {
    await page.goto("/destinations");
    await waitForLoaded(page);

    await page.getByRole("button", { name: "자연" }).click();
    await page.waitForTimeout(500);

    const cards = page.locator('a[href^="/destinations/dest-"]');
    await expect(cards).toHaveCount(3);

    const cardTexts = await cards.allTextContents();
    const combined = cardTexts.join(" ");
    expect(combined).toContain("제주도");
    expect(combined).toContain("속초");
    expect(combined).toContain("담양");
  });

  test("해변 카테고리 필터", async ({ page }) => {
    await page.goto("/destinations");
    await waitForLoaded(page);

    await page.getByRole("button", { name: "해변" }).click();
    await page.waitForTimeout(500);

    const cards = page.locator('a[href^="/destinations/dest-"]');
    await expect(cards).toHaveCount(3);

    const cardTexts = await cards.allTextContents();
    const combined = cardTexts.join(" ");
    expect(combined).toContain("부산");
    expect(combined).toContain("강릉");
    expect(combined).toContain("여수");
  });

  test("역사 카테고리 필터", async ({ page }) => {
    await page.goto("/destinations");
    await waitForLoaded(page);

    await page.getByRole("button", { name: "역사" }).click();
    await page.waitForTimeout(500);

    const cards = page.locator('a[href^="/destinations/dest-"]');
    await expect(cards).toHaveCount(3);

    const cardTexts = await cards.allTextContents();
    const combined = cardTexts.join(" ");
    expect(combined).toContain("경주");
    expect(combined).toContain("전주");
    expect(combined).toContain("안동");
  });

  test("도시 카테고리 필터", async ({ page }) => {
    await page.goto("/destinations");
    await waitForLoaded(page);

    await page.getByRole("button", { name: "도시" }).click();
    await page.waitForTimeout(500);

    const cards = page.locator('a[href^="/destinations/dest-"]');
    await expect(cards).toHaveCount(1);

    const cardTexts = await cards.allTextContents();
    const combined = cardTexts.join(" ");
    expect(combined).toContain("서울");
  });
});

test.describe("여행지 상세", () => {
  test("제주도 상세 정보가 표시된다", async ({ page }) => {
    await page.goto("/destinations/dest-jeju");
    await waitForLoaded(page);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("제주도");
    await expect(page.getByText("제주특별자치도")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "이 여행지로 일정 만들기" })
    ).toBeVisible();

    // Verify spots section exists
    const spotsSection = page.locator("text=관광지, text=맛집, text=카페");
    const pageContent = await page.textContent("body");
    const hasSpotsSection =
      pageContent?.includes("관광지") ||
      pageContent?.includes("맛집") ||
      pageContent?.includes("카페");
    expect(hasSpotsSection).toBeTruthy();
  });

  test("'이 여행지로 일정 만들기' 클릭 시 이동", async ({ page }) => {
    await page.goto("/destinations/dest-jeju");
    await waitForLoaded(page);

    await page
      .getByRole("link", { name: "이 여행지로 일정 만들기" })
      .click();
    await expect(page).toHaveURL(/\/plan\?dest=dest-jeju/);
  });

  test("잘못된 ID는 목록으로 리다이렉트", async ({ page }) => {
    await page.goto("/destinations/invalid-id");
    await page.waitForURL("**/destinations", { timeout: 10000 });

    expect(page.url()).toMatch(/\/destinations$/);
  });
});
