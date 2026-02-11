import { Page, expect } from "@playwright/test";

/**
 * Wait for LoadingSpinner (role="status") to disappear from the page.
 */
export async function waitForLoaded(page: Page) {
  const spinner = page.getByRole("status", { name: "로딩 중" });
  // Only wait if spinner is visible
  if (await spinner.isVisible().catch(() => false)) {
    await spinner.waitFor({ state: "hidden", timeout: 15000 });
  }
}

/**
 * Create a plan via API (bypasses UI for faster test setup).
 * Returns the created plan object with `id`.
 */
export async function createPlanViaAPI(
  page: Page,
  options: {
    destinationId?: string;
    startDate?: string;
    endDate?: string;
    travelers?: number;
    totalBudget?: number;
    preferences?: { style?: string };
  } = {}
) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);

  const body = {
    destinationId: options.destinationId ?? "dest-jeju",
    startDate: options.startDate ?? start.toISOString().split("T")[0],
    endDate: options.endDate ?? end.toISOString().split("T")[0],
    travelers: options.travelers ?? 2,
    totalBudget: options.totalBudget,
    preferences: options.preferences,
  };

  const response = await page.request.post("/api/plan", {
    data: body,
  });
  expect(response.ok()).toBeTruthy();
  return response.json();
}

/**
 * Delete a plan via API (cleanup after tests).
 */
export async function deletePlanViaAPI(page: Page, planId: string) {
  const response = await page.request.delete(`/api/plan?id=${planId}`);
  return response.ok();
}
