import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchPublishedProjectsResult } from "./projects";

const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;
const originalBackendUrl = process.env.BACKEND_URL;

afterEach(() => {
  if (originalApiUrl === undefined) {
    delete process.env.NEXT_PUBLIC_API_URL;
  } else {
    process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
  }
  if (originalBackendUrl === undefined) {
    delete process.env.BACKEND_URL;
  } else {
    process.env.BACKEND_URL = originalBackendUrl;
  }
});

describe("fetchPublishedProjectsResult (V-P1-01)", () => {
  it("returns empty array with source=api when API succeeds with []", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.com";
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ success: true, items: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    const result = await fetchPublishedProjectsResult(mockFetch);
    assert.equal(result.source, "api");
    assert.deepEqual(result.items, []);
  });

  it("filters out draft, deleted, and malformed rows and orders published projects", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.com";
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          success: true,
          items: [
            {
              id: "p2",
              slug: "second-project",
              title: "Second",
              status: "published",
              order: 2,
            },
            {
              id: "draft-1",
              slug: "hidden-draft",
              title: "Draft Project",
              status: "draft",
              order: 0,
            },
            { id: "", slug: "bad", title: "Bad", status: "published", order: 1 },
            {
              id: "p1",
              slug: "first-project",
              title: "First",
              status: "published",
              order: 1,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );

    const result = await fetchPublishedProjectsResult(mockFetch);
    assert.equal(result.source, "api");
    assert.deepEqual(
      result.items.map((p) => p.slug),
      ["first-project", "second-project"],
    );
  });

  it("returns source=error and [] on HTTP 500 without resurrecting seed data", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.com";
    const mockFetch: typeof fetch = async () =>
      new Response("Internal Server Error", { status: 500 });

    const result = await fetchPublishedProjectsResult(mockFetch);
    assert.equal(result.source, "error");
    assert.deepEqual(result.items, []);
  });

  it("returns source=error and [] on malformed API payload", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.com";
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ success: true, items: "not-an-array" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    const result = await fetchPublishedProjectsResult(mockFetch);
    assert.equal(result.source, "error");
    assert.deepEqual(result.items, []);
  });

  it("prefers Vercel BACKEND_URL service binding over NEXT_PUBLIC_API_URL", async () => {
    process.env.BACKEND_URL = "https://backend.internal.vercel";
    process.env.NEXT_PUBLIC_API_URL = "https://fallback.example.com";
    let calledUrl = "";
    const mockFetch: typeof fetch = async (input) => {
      calledUrl = String(input);
      return new Response(JSON.stringify({ success: true, items: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const result = await fetchPublishedProjectsResult(mockFetch);
    assert.equal(result.source, "api");
    assert.equal(
      calledUrl,
      "https://backend.internal.vercel/api/crm/public/projects",
    );
  });
});
