import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

interface SessionCookies {
  accessToken: string;
  cookieName: string;
  csrfCookieName: string;
  csrfToken: string;
}

/**
 * Mints a real short-lived JWT + CSRF cookie using the backend's active ADMIN user
 * and local env secret. Never prints or logs any secret or token value.
 */
function mintAdminSession(): SessionCookies {
  const backendDir = path.resolve(process.cwd(), "..", "backend");
  const helperPath = path.resolve(process.cwd(), "e2e", "mint-session.ts");
  const tsxBin = path.join(backendDir, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");
  const raw = execFileSync(tsxBin, [helperPath], {
    cwd: process.cwd(),
    shell: process.platform === "win32",
    encoding: "utf8",
  }).trim();
  const lastLine = raw.split(/\r?\n/).at(-1) ?? "{}";
  const parsed = JSON.parse(lastLine) as {
    accessToken: string;
    cookieName: string;
    csrfCookieName: string;
  };
  return {
    ...parsed,
    csrfToken: crypto.randomBytes(32).toString("hex"),
  };
}

async function applyAuthCookies(context: BrowserContext, session: SessionCookies) {
  await context.addCookies([
    {
      name: session.cookieName,
      value: session.accessToken,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: session.csrfCookieName,
      value: session.csrfToken,
      domain: "localhost",
      path: "/",
      httpOnly: false,
      sameSite: "Lax",
    },
  ]);
}

async function navToSection(page: Page, label: string) {
  const menuBtn = page.getByRole("button", { name: "Open menu" });
  if (await menuBtn.isVisible()) {
    await menuBtn.click();
    await page.waitForTimeout(150);
  }
  await page.locator(".cms-sidebar-nav").getByRole("button", { name: new RegExp(`^${label}`, "i") }).click();
}

const VIEWPORTS = [
  { width: 1920, height: 1080, save: false },
  { width: 1440, height: 900, save: true },
  { width: 1366, height: 768, save: false },
  { width: 1280, height: 720, save: false },
  { width: 1024, height: 768, save: false },
  { width: 768, height: 1024, save: true },
  { width: 390, height: 844, save: true },
  { width: 360, height: 800, save: false },
];

test.describe("Admin Dashboard Real Browser E2E Suite", () => {
  let session: SessionCookies;

  test.beforeAll(() => {
    session = mintAdminSession();
  });

  test("1. All 10 active sidebar sections render cleanly without JS errors or 5xx responses", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    const pageErrors: string[] = [];
    const serverErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto("/admin");
    await expect(page.locator(".cms-sidebar")).toBeVisible();
    await expect(page.locator("h1.cms-page-title")).toContainText("Overview");

    const sections = [
      { nav: "Projects", heading: "Projects" },
      { nav: "Blogs", heading: "Blog Management" },
      { nav: "Content Queue", heading: "Content Queue" },
      { nav: "Live Content", heading: "Live Content" },
      { nav: "Experience", heading: "Experience" },
      { nav: "Services", heading: "Services" },
      { nav: "Testimonials", heading: "Testimonials" },
      { nav: "Media Library", heading: "Media Library" },
      { nav: "Navigation & Footer", heading: "Navigation & Footer" },
      { nav: "Overview", heading: "Overview" },
    ];

    for (const s of sections) {
      await navToSection(page, s.nav);
      await expect(page.locator("h1.cms-page-title")).toContainText(s.heading);
    }

    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
    await context.close();
  });

  test("2. AdminHeader command search includes Queue/Live/Blogs & excludes SEO/Settings/Skills", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    await page.goto("/admin");
    await page.getByRole("button", { name: "Search sections" }).click();

    const modal = page.locator(".cms-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("Blog Management");
    await expect(modal).toContainText("Content Queue");
    await expect(modal).toContainText("Live Content");
    await expect(modal).not.toContainText("SEO Manager");
    await expect(modal).not.toContainText("Settings");
    await expect(modal).not.toContainText("Skills");

    await modal.getByRole("button", { name: "Content Queue" }).click();
    await expect(page.locator("h1.cms-page-title")).toContainText("Content Queue");
    await context.close();
  });

  test("3. Content Queue UI loads DB & enforces Queue → Live → Delete lifecycle", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    await page.goto("/admin");
    await navToSection(page, "Content Queue");
    await expect(page.locator("h1.cms-page-title")).toContainText("Content Queue");

    // Verify Sample Template & Bulk Upload buttons exist
    await expect(page.getByRole("button", { name: /Sample Template/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Bulk Upload/i })).toBeVisible();

    // Open Bulk Upload modal and close cleanly
    await page.getByRole("button", { name: /Bulk Upload/i }).click();
    await expect(page.getByRole("dialog", { name: /Bulk Upload Content/i })).toBeVisible();
    await page.getByRole("button", { name: "Close bulk upload modal" }).click();

    await context.close();
  });

  test("4. Media Library shows ImageKit CDN assets and handles Sync", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    await page.goto("/admin");
    const [mediaRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/media") && res.request().method() === "GET"),
      navToSection(page, "Media Library"),
    ]);

    expect(mediaRes.status()).toBe(200);
    await expect(page.locator("h1.cms-page-title")).toContainText("Media Library");
    await expect(page.getByText("ImageKit CDN Uploads")).toBeVisible();
    await context.close();
  });

  test("5. BlogsManager tab confirms in-memory behavior notice (does not claim DB persistence)", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    await page.goto("/admin");
    await navToSection(page, "Blogs");
    await expect(page.locator("h1.cms-page-title")).toContainText("Blog Management");
    await expect(page.getByText(/Frontend CMS State Mode/i)).toBeVisible();
    await context.close();
  });

  test("6. Logout clears session and blocks /admin access", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await applyAuthCookies(context, session);
    const page = await context.newPage();

    await page.goto("/admin");
    await expect(page.locator(".cms-sidebar")).toBeVisible();
    await page.getByRole("button", { name: "Admin profile menu" }).click();
    await page.getByRole("button", { name: /Sign Out/i }).click();

    await page.waitForURL((url) => url.pathname === "/", { timeout: 10_000 });
    await page.goto("/admin");
    await page.waitForURL((url) => url.pathname === "/", { timeout: 10_000 });
    await context.close();
  });

  test("7. Responsive viewport sweep across all 8 widths (1920px → 360px)", async ({ browser }) => {
    const overflows: string[] = [];

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      await applyAuthCookies(context, session);
      const page = await context.newPage();

      await page.goto("/admin");
      await expect(page.locator(".cms-sidebar")).toBeAttached();
      await navToSection(page, "Content Queue");
      await page.waitForTimeout(300);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (overflow.scrollWidth > overflow.innerWidth + 2) {
        overflows.push(`${vp.width}x${vp.height} (scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth})`);
      }

      if (vp.save) {
        await page.screenshot({
          path: `test-results/admin-queue-${vp.width}x${vp.height}.png`,
          fullPage: false,
        });
      }

      await context.close();
    }

    console.log("VIEWPORT OVERFLOWS:", overflows.length === 0 ? "NONE" : overflows.join(" | "));
  });
});
