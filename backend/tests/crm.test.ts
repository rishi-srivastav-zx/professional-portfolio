import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { crmRouter } from "../src/routes/crm.routes.js";
import {
  experienceSchema,
  navigationSchema,
  projectSchema,
  serviceSchema,
  testimonialSchema,
} from "../src/validators/crm.validator.js";

async function withServer(run: (baseUrl: string) => Promise<void>): Promise<void> {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe("CRM Sections Backend (Projects, Experience, Services, Testimonials, Navigation)", () => {
  it("1. Strictly rejects unauthenticated access to all CRM endpoints (401)", async () => {
    await withServer(async (baseUrl) => {
      for (const path of [
        "/api/crm/bootstrap",
        "/api/crm/projects",
        "/api/crm/experiences",
        "/api/crm/services",
        "/api/crm/testimonials",
        "/api/crm/navigation",
      ]) {
        const res = await fetch(`${baseUrl}${path}`);
        assert.equal(res.status, 401, `Expected 401 for ${path}`);
      }
    });
  });

  it("2. Strictly excludes Settings, SEO Manager, and Skills Manager routes", () => {
    const registeredPaths = crmRouter.stack
      .filter((layer) => layer.route?.path)
      .map((layer) => String(layer.route?.path));

    assert.equal(registeredPaths.some((p) => p.includes("settings")), false);
    assert.equal(registeredPaths.some((p) => p.includes("seo")), false);
    assert.equal(registeredPaths.some((p) => p.includes("skills")), false);
  });

  it("3. Validates Project, Experience, Service, Testimonial, and Navigation payloads", () => {
    assert.equal(projectSchema.safeParse({ title: "", slug: "ok" }).success, false);
    assert.equal(
      projectSchema.safeParse({
        title: "Portfolio v2",
        slug: "portfolio-v2",
        status: "published",
      }).success,
      true,
    );

    assert.equal(experienceSchema.safeParse({ organization: "Acme", title: "Dev", year: "2026" }).success, true);
    assert.equal(serviceSchema.safeParse({ title: "Full Stack Dev" }).success, true);
    assert.equal(testimonialSchema.safeParse({ clientName: "Alex", quote: "Great work!", rating: 5 }).success, true);
    assert.equal(testimonialSchema.safeParse({ clientName: "Alex", quote: "Hi", rating: 9 }).success, false);
    assert.equal(
      navigationSchema.safeParse({
        brandName: "Rishi",
        headerLinks: [{ id: "1", label: "Home", url: "/", visible: true, order: 1 }],
        footerLinks: [],
        socialLinks: [],
      }).success,
      true,
    );
  });
});
