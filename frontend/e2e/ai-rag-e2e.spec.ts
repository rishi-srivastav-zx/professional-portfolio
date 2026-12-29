import { expect, test } from "@playwright/test";

test.describe("Step 04E — Portfolio AI Widget SSE & Integration E2E", () => {
  test("streams SSE response, displays citations, submits feedback, restores history, and handles 429", async ({
    page,
  }) => {
    const baseUrl = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3001";
    const convId = "11111111-1111-4111-8111-111111111111";
    const userMsgId = "22222222-2222-4222-8222-222222222222";
    const botMsgId = "33333333-3333-4333-8333-333333333333";

    let feedbackReceived: Record<string, unknown> | null = null;
    let chatCallCount = 0;

    await page.route("**/api/ai/**", async (route) => {
      const req = route.request();
      const origin = req.headers()["origin"] || baseUrl;
      const corsHeaders = {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "Content-Type, Accept, X-CSRF-Token",
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      };

      if (req.method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }

      const url = req.url();
      if (url.includes("/api/ai/chat")) {
        chatCallCount += 1;
        if (chatCallCount >= 2) {
          await route.fulfill({
            status: 429,
            headers: corsHeaders,
            contentType: "application/json",
            body: JSON.stringify({ success: false, message: "Too many requests" }),
          });
          return;
        }

        const sseBody = [
          `event: meta\ndata: ${JSON.stringify({ conversationId: convId, userMessageId: userMsgId, language: "ENGLISH" })}\n\n`,
          `event: sources\ndata: ${JSON.stringify({
            sources: [
              {
                index: 1,
                sourceId: "doc-1",
                sourceType: "DOCUMENT",
                title: "Portfolio.pdf",
                category: "Projects",
                pageNumber: 2,
                href: "/#portfolio",
                score: 0.92,
              },
            ],
          })}\n\n`,
          `event: delta\ndata: ${JSON.stringify({ text: "Rishi built " })}\n\n`,
          `event: delta\ndata: ${JSON.stringify({ text: "Next.js & pgvector systems." })}\n\n`,
          `event: done\ndata: ${JSON.stringify({
            conversationId: convId,
            messageId: botMsgId,
            language: "ENGLISH",
            latencyMs: 55,
            promptTokens: 80,
            completionTokens: 10,
            unanswered: false,
          })}\n\n`,
        ].join("");

        await route.fulfill({
          status: 200,
          headers: corsHeaders,
          contentType: "text/event-stream; charset=utf-8",
          body: sseBody,
        });
        return;
      }

      if (url.includes(`/api/ai/messages/${botMsgId}/feedback`)) {
        feedbackReceived = req.postDataJSON() as Record<string, unknown>;
        await route.fulfill({
          status: 200,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({ success: true, data: { messageId: botMsgId, feedback: "up" } }),
        });
        return;
      }

      if (url.includes(`/api/ai/conversations/${convId}`)) {
        await route.fulfill({
          status: 200,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: {
              id: convId,
              firstQuestion: "What has Rishi built?",
              language: "ENGLISH",
              status: "ANSWERED",
              messageCount: 2,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              messages: [
                {
                  id: userMsgId,
                  role: "USER",
                  content: "What has Rishi built?",
                  language: "ENGLISH",
                  createdAt: new Date().toISOString(),
                },
                {
                  id: botMsgId,
                  role: "ASSISTANT",
                  content: "Rishi built Next.js & pgvector systems.",
                  language: "ENGLISH",
                  citations: [
                    {
                      index: 1,
                      sourceId: "doc-1",
                      sourceType: "DOCUMENT",
                      title: "Portfolio.pdf",
                      category: "Projects",
                      pageNumber: 2,
                      href: "/#portfolio",
                      score: 0.92,
                    },
                  ],
                  feedback: "up",
                  createdAt: new Date().toISOString(),
                },
              ],
            },
          }),
        });
        return;
      }

      await route.continue();
    });

    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      document.querySelectorAll(".preloader").forEach((el) => {
        (el as HTMLElement).style.display = "none";
      });
    });

    // Wait for client hydration (welcome bubble renders via useEffect), then open chatbot widget
    await expect(page.locator(".pai-greeting-primary")).toBeVisible({ timeout: 8000 });
    await page.locator(".pai-launcher").click();
    await expect(page.locator(".pai-panel")).toBeVisible();

    // Send message and verify streamed response + source citation
    await page.locator(".pai-input").fill("What has Rishi built?");
    await page.locator('[aria-label="Send message"]').click();

    await expect(page.locator(".pai-assistant-prose").first()).toContainText(
      "Rishi built Next.js & pgvector systems.",
    );
    await expect(page.locator(".pai-citation-chip").first()).toContainText("Portfolio.pdf · p.2");

    // Submit thumbs-up feedback
    await page.locator('[aria-label="Helpful"]').first().click();
    await expect.poll(() => feedbackReceived).not.toBeNull();
    expect((feedbackReceived as unknown as { feedback: string }).feedback).toBe("up");

    // Trigger 429 rate-limit error handling
    await page.locator(".pai-input").fill("Second message");
    await page.locator('[aria-label="Send message"]').click();
    await expect(page.locator(".pai-error-box")).toContainText(/too many messages/i);

    // Reload and verify conversation history restores from backend
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      document.querySelectorAll(".preloader").forEach((el) => {
        (el as HTMLElement).style.display = "none";
      });
    });
    await expect(page.locator(".pai-greeting-primary")).toBeVisible({ timeout: 8000 });
    await page.locator(".pai-launcher").click();
    await expect(page.locator(".pai-panel")).toBeVisible();
    await expect(page.locator(".pai-assistant-prose").first()).toContainText(
      "Rishi built Next.js & pgvector systems.",
      { timeout: 8000 },
    );
  });
});
