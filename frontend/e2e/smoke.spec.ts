import { expect, test } from "@playwright/test";

test.describe("Smoke Tests (Public & Auth Guards)", () => {
  test("1. Homepage renders cleanly with no fatal console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator(".footer-three-area")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("2. Unauthenticated /admin redirects safely to /", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL((url) => url.pathname === "/", { timeout: 10_000 });
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("3. Blog listing and detail page open instantly without stuck preloader", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.locator(".preloader")).toHaveCount(0);

    const firstArticle = page.locator("main a[href^='/blog/']").first();
    await expect(firstArticle).toBeVisible();
    await firstArticle.click();

    await page.waitForURL(/\/blog\/.+/, { timeout: 10_000 });
    await expect(page.locator(".preloader")).toHaveCount(0);
    await expect(page.locator("h1.blg-article-title")).toBeVisible();
    await expect(page.locator("aside.blg-author-card")).toBeVisible();
  });

  test("4. Public Footer Contact Form validates & persists to backend", async ({ page }) => {
    await page.goto("/");
    const form = page.locator(".footer-three-form form");
    await form.scrollIntoViewIfNeeded();

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/contact") && res.request().method() === "POST",
      ),
      (async () => {
        await form.getByPlaceholder("First Name").fill("__pw_verify_user");
        await form.getByPlaceholder("Email Address").fill("pw-verify@example.com");
        await form.getByPlaceholder("Message").fill("Playwright real browser verification message.");
        await form.getByRole("button", { name: /submit message/i }).click();
      })(),
    ]);

    expect(response.status()).toBe(201);
    await expect(form.getByRole("status")).toContainText(/thank you/i);
  });
});
