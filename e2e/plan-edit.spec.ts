import { test, expect } from "@playwright/test";
import { waitForLoaded, createPlanViaAPI, deletePlanViaAPI } from "./helpers";

test.describe("일정 수정 페이지", () => {
  let planId: string;

  async function generatePlanAndGoToEdit(page: import("@playwright/test").Page) {
    const plan = await createPlanViaAPI(page);
    planId = plan.id;

    // Navigate to plan detail and trigger AI generation
    await page.goto(`/plan/${planId}`);
    await waitForLoaded(page);

    await page.getByRole("button", { name: "AI 일정 생성하기" }).click();
    await expect(
      page.getByText("일정이 성공적으로 생성되었습니다!")
    ).toBeVisible({ timeout: 30000 });

    // Navigate to edit page
    await page.goto(`/plan/${planId}/edit`);
    await waitForLoaded(page);
  }

  test.afterEach(async ({ page }) => {
    if (planId) {
      await deletePlanViaAPI(page, planId);
    }
  });

  test("일정 목록과 채팅 인터페이스가 표시된다", async ({ page }) => {
    await generatePlanAndGoToEdit(page);

    // Verify page heading
    await expect(page.getByRole("heading", { level: 1, name: "일정 수정" })).toBeVisible();

    // Verify two-column layout headings
    await expect(page.getByRole("heading", { level: 2, name: "현재 일정" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "AI와 대화하며 수정" })
    ).toBeVisible();

    // Verify chat input and send button
    await expect(
      page.getByPlaceholder("수정할 내용을 입력하세요...")
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "전송" })).toBeVisible();
  });

  test("메시지 입력 후 사용자 메시지가 표시된다", async ({ page }) => {
    await generatePlanAndGoToEdit(page);

    // Mock the chat API
    await page.route("**/api/ai/chat", async (route) => {
      const sseBody = [
        'data: {"chunk":"수정"}\n\n',
        'data: {"chunk":" 사항이"}\n\n',
        'data: {"chunk":" 반영되었습니다."}\n\n',
        'data: {"done":true,"response":{"message":"수정 사항이 반영되었습니다."}}\n\n',
      ].join("");

      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        headers: {
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
        body: sseBody,
      });
    });

    // Type and send message
    const input = page.getByPlaceholder("수정할 내용을 입력하세요...");
    await input.fill("2일차에 카페를 추가해줘");
    await page.getByRole("button", { name: "전송" }).click();

    // Verify user message appears in chat
    await expect(page.getByText("2일차에 카페를 추가해줘")).toBeVisible();
  });

  test("Enter 키로 전송", async ({ page }) => {
    await generatePlanAndGoToEdit(page);

    // Mock the chat API
    await page.route("**/api/ai/chat", async (route) => {
      const sseBody = [
        'data: {"chunk":"확인"}\n\n',
        'data: {"done":true,"response":{"message":"확인했습니다."}}\n\n',
      ].join("");

      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        headers: {
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
        body: sseBody,
      });
    });

    // Type message and press Enter
    const input = page.getByPlaceholder("수정할 내용을 입력하세요...");
    await input.fill("일정을 변경해줘");
    await input.press("Enter");

    // Verify user message appears
    await expect(page.getByText("일정을 변경해줘")).toBeVisible();
  });

  test("스트리밍 중 입력 비활성화", async ({ page }) => {
    await generatePlanAndGoToEdit(page);

    // Mock the chat API with a delay to simulate slow streaming
    await page.route("**/api/ai/chat", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const sseBody =
        'data: {"done":true,"response":{"message":"완료"}}\n\n';
      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: sseBody,
      });
    });

    // Type and send message
    const input = page.getByPlaceholder("수정할 내용을 입력하세요...");
    await input.fill("일정 수정해줘");
    await page.getByRole("button", { name: "전송" }).click();

    // Immediately check that the input is disabled during streaming
    await expect(input).toBeDisabled();
  });

  test("AI 응답이 채팅에 표시된다", async ({ page }) => {
    await generatePlanAndGoToEdit(page);

    // Mock the chat API with SSE response
    await page.route("**/api/ai/chat", async (route) => {
      const sseBody = [
        'data: {"chunk":"수정"}\n\n',
        'data: {"chunk":" 사항이"}\n\n',
        'data: {"chunk":" 반영되었습니다."}\n\n',
        'data: {"done":true,"response":{"message":"수정 사항이 반영되었습니다."}}\n\n',
      ].join("");

      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        headers: {
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
        body: sseBody,
      });
    });

    // Send a message
    const input = page.getByPlaceholder("수정할 내용을 입력하세요...");
    await input.fill("일정을 수정해주세요");
    await page.getByRole("button", { name: "전송" }).click();

    // Wait for AI response to appear in chat
    await expect(
      page.getByText("수정 사항이 반영되었습니다.")
    ).toBeVisible({ timeout: 10000 });
  });
});
