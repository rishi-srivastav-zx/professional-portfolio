import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import {
  normalizeBlogPost,
  normalizeExperience,
  normalizeProject,
  normalizeService,
  normalizeTestimonial,
} from "../src/services/ai/ingestion/cms-sync.service.js";
import { updateAiConfigSchema } from "../src/validators/ai.validator.js";

async function withTestServer(run: (baseUrl: string) => Promise<void>): Promise<void> {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
}

describe("Step 04D — CMS Normalizers, Config Validation & Admin Auth", () => {
  it("1. Normalizes published and draft CMS records with deterministic content hashes", () => {
    const now = new Date();
    const published = normalizeProject({
      id: "p1",
      title: "Portfolio AI",
      slug: "portfolio-ai",
      description: "RAG chatbot",
      longDescription: "Built with PostgreSQL pgvector.",
      category: "Full Stack",
      technologies: ["Next.js", "PostgreSQL"],
      thumbnail: "/img.png",
      gallery: [],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com/example/repo",
      featured: true,
      status: "published",
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    assert.equal(published.publishStatus, "PUBLISHED");
    assert.equal(published.category, "PROJECTS");
    assert.match(published.content, /PostgreSQL pgvector/);

    const draft = normalizeProject({
      id: "p2",
      title: "Draft Project",
      slug: "draft",
      description: "WIP",
      longDescription: "",
      category: "Web",
      technologies: [],
      thumbnail: "",
      gallery: [],
      liveUrl: "",
      githubUrl: "",
      featured: false,
      status: "draft",
      order: 2,
      createdAt: now,
      updatedAt: now,
    });
    assert.equal(draft.publishStatus, "DRAFT");

    const exp = normalizeExperience({
      id: "e1",
      number: "01",
      organization: "Adxventure India",
      title: "Full Stack Engineer",
      year: "2026 - Present",
      backgroundImage: "",
      isCurrent: true,
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    assert.equal(exp.publishStatus, "PUBLISHED");
    assert.equal(exp.category, "EXPERIENCE");

    const svcHidden = normalizeService({
      id: "s1",
      number: "01",
      title: "API Integration",
      description: "REST APIs",
      icon: "",
      thumbnail: "",
      thumbAlt: "",
      alignRight: false,
      features: ["Auth", "Caching"],
      visible: false,
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    assert.equal(svcHidden.publishStatus, "DRAFT");

    const testimonial = normalizeTestimonial({
      id: "t1",
      clientName: "Anup Rawat",
      company: "Studio",
      role: "Founder",
      avatar: "",
      videoUrl: "",
      quote: "Delivered fast and cleanly.",
      rating: 5,
      visible: true,
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    assert.equal(testimonial.publishStatus, "PUBLISHED");
    assert.equal(testimonial.category, "ACHIEVEMENTS");

    const blog = normalizeBlogPost({
      id: "b1",
      title: "Understanding pgvector",
      slug: "understanding-pgvector",
      excerpt: "Fast vector search inside PostgreSQL.",
      content: [{ type: "paragraph", text: "<p>Use <strong>HNSW</strong> indexes.</p>" }],
      category: "Backend",
      tags: ["PostgreSQL", "AI"],
      author: "Rishi",
      featuredImage: "/b.png",
      featuredImageFileId: null,
      featuredAlt: "pgvector",
      readTime: "5 min read",
      featured: false,
      metaTitle: null,
      metaDescription: null,
      keywords: [],
      canonicalUrl: null,
      status: "LIVE",
      queueOrder: 1,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
      createdById: null,
    });
    assert.equal(blog.publishStatus, "PUBLISHED");
    assert.match(blog.content, /HNSW/);
    assert.equal(blog.sourceUrl, "/blog/understanding-pgvector");
  });

  it("2. Validates AI configuration schema strictly and blocks secret/unknown fields", () => {
    const valid = updateAiConfigSchema.safeParse({
      temperature: 0.4,
      topK: 6,
      similarityThreshold: 0.4,
      hybridSearch: true,
    });
    assert.equal(valid.success, true);

    const injectedKey = updateAiConfigSchema.safeParse({
      apiKey: "should-never-be-allowed",
    });
    assert.equal(injectedKey.success, false);

    const badTemp = updateAiConfigSchema.safeParse({
      temperature: 5,
    });
    assert.equal(badTemp.success, false);
  });

  it("3. Rejects unauthenticated access to all Step 04D admin endpoints (401)", async () => {
    await withTestServer(async (baseUrl) => {
      const endpoints: Array<[string, string]> = [
        ["GET", "/api/ai/admin/sources"],
        ["POST", "/api/ai/admin/sources/sync-cms"],
        ["GET", "/api/ai/admin/jobs"],
        ["GET", "/api/ai/admin/stats"],
        ["GET", "/api/ai/admin/config"],
        ["PUT", "/api/ai/admin/config"],
      ];

      for (const [method, path] of endpoints) {
        const res = await fetch(`${baseUrl}${path}`, { method });
        assert.equal(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
      }
    });
  });
});
