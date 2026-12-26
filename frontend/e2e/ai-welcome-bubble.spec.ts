import { expect, test } from "@playwright/test";

test.describe("AI Welcome Bubble Visibility", () => {
  for (const vp of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    test(`full visibility lifecycle on ${vp.name}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      // 1. Fresh browser session → bubble appears automatically
      const baseUrl = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3001";
      await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        document.querySelectorAll(".preloader").forEach((el) => {
          (el as HTMLElement).style.display = "none";
        });
      });

      const stack = page.locator(".pai-greetings-stack");
      const primaryBubble = page.locator(".pai-greeting-primary");
      const secondaryBubble = page.locator(".pai-greeting-secondary");
      const launcher = page.locator(".pai-launcher");

      await expect(primaryBubble).toBeVisible({ timeout: 5000 });
      await expect(primaryBubble).toContainText("Hey! 👋 Ask me about anything.");
      await expect(secondaryBubble).toBeVisible({ timeout: 5000 });
      await expect(secondaryBubble).toContainText("Want to build your website?");
      await page.waitForTimeout(450);

      // Verify positioned directly above launcher & inside viewport & opacity=1
      const geom = await page.evaluate(() => {
        const s = document.querySelector(".pai-greetings-stack")!;
        const p = document.querySelector(".pai-greeting-primary")!;
        const sec = document.querySelector(".pai-greeting-secondary")!;
        const l = document.querySelector(".pai-launcher")!;
        const sr = s.getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        const secr = sec.getBoundingClientRect();
        const lr = l.getBoundingClientRect();
        const scs = getComputedStyle(s);
        const pcs = getComputedStyle(p);
        const secs = getComputedStyle(sec);
        return {
          above: sr.bottom <= lr.top + 4,
          stacked: secr.bottom <= pr.top + 2,
          inViewport: sr.top >= 0 && sr.left >= 0 && sr.right <= window.innerWidth,
          opacity: Math.min(Number(pcs.opacity), Number(secs.opacity)),
          zIndex: Number(scs.zIndex),
        };
      });
      expect(geom.above).toBe(true);
      expect(geom.stacked).toBe(true);
      expect(geom.inViewport).toBe(true);
      expect(geom.opacity).toBeGreaterThan(0.95);
      expect(geom.zIndex).toBeGreaterThanOrEqual(9990);

      // 2. Refresh (without dismissing) → still appears
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        document.querySelectorAll(".preloader").forEach((el) => {
          (el as HTMLElement).style.display = "none";
        });
      });
      await expect(primaryBubble).toBeVisible({ timeout: 5000 });
      await expect(secondaryBubble).toBeVisible({ timeout: 5000 });

      // 3. Open chatbot → bubbles hide
      await launcher.click();
      await expect(page.locator(".pai-panel")).toBeVisible();
      await expect(stack).toHaveCount(0);

      // 4. Close chatbot without clicking X → bubbles reappear
      await page.locator('[aria-label="Close assistant"]').click();
      await expect(page.locator(".pai-panel")).toHaveCount(0);
      await expect(primaryBubble).toBeVisible();
      await expect(secondaryBubble).toBeVisible();

      // 5. Navigate to /blog → bubbles still visible & properly positioned
      await page.goto(`${baseUrl}/blog`, { waitUntil: "domcontentloaded" });
      await expect(primaryBubble).toBeVisible({ timeout: 5000 });
      await expect(secondaryBubble).toBeVisible({ timeout: 5000 });

      // 6. Click X close button on primary greeting → stack disappears & stays hidden on reload
      await page.locator('[aria-label="Dismiss greeting"]').click();
      await expect(stack).toHaveCount(0);
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(900);
      await expect(stack).toHaveCount(0);

      await context.close();
    });
  }
});
