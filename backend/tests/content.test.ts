import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import ExcelJS from "exceljs";
import { createApp } from "../src/app.js";
import {
  generateCsvTemplate,
  generateExcelTemplate,
  parseAndValidateSpreadsheet,
} from "../src/utils/contentSpreadsheet.js";
import {
  detectImageMagicBytes,
  validateImageBuffer,
} from "../src/utils/imageValidation.js";
import {
  createContentSchema,
  updateContentSchema,
} from "../src/validators/content.validator.js";

async function withTestServer(
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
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

describe("Content Queue, Security, Spreadsheet & ImageKit Utilities", () => {
  it("1. Rejects unauthenticated access to protected content & media endpoints (401)", async () => {
    await withTestServer(async (baseUrl) => {
      const resList = await fetch(`${baseUrl}/api/content`);
      assert.equal(resList.status, 401);

      const resTemplate = await fetch(`${baseUrl}/api/content/template`);
      assert.equal(resTemplate.status, 401);

      const resMediaAuth = await fetch(`${baseUrl}/api/media/auth`);
      assert.equal(resMediaAuth.status, 401);
    });
  });

  it("2. Rejects mutations without auth/CSRF token (401/403)", async () => {
    await withTestServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test" }),
      });
      assert.ok(res.status === 401 || res.status === 403);
    });
  });

  it("3. updateContentSchema strips status so edits never change QUEUE/LIVE lifecycle", () => {
    const parsed = updateContentSchema.parse({
      title: "Updated Title",
      status: "LIVE",
    });
    assert.equal(parsed.title, "Updated Title");
    assert.equal("status" in parsed, false);
  });

  it("4. createContentSchema validates slug format and rejects LIVE directly", () => {
    const badSlug = createContentSchema.safeParse({
      title: "My Post",
      slug: "Bad Slug!",
      excerpt: "Short excerpt",
      content: "<p>Hello</p>",
      category: "Development",
      featuredImage: "/assets/test.jpg",
    });
    assert.equal(badSlug.success, false);

    const directLive = createContentSchema.safeParse({
      title: "My Post",
      slug: "my-post",
      excerpt: "Short excerpt",
      content: "<p>Hello</p>",
      category: "Development",
      featuredImage: "/assets/test.jpg",
      status: "LIVE",
    });
    assert.equal(directLive.success, false);
  });

  it("5. Generates valid 3-sheet Excel (.xlsx) template", async () => {
    const buffer = await generateExcelTemplate();
    assert.ok(buffer.length > 0);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(
      buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer,
    );
    const sheetNames = wb.worksheets.map((ws) => ws.name);
    assert.deepEqual(sheetNames, ["Sample Data", "Column Instructions", "Example Values"]);
  });

  it("6. Parses CSV template and detects existing DB duplicate slugs", async () => {
    const csv = await generateCsvTemplate();
    const buffer = Buffer.from(csv, "utf8");
    const result = await parseAndValidateSpreadsheet(
      buffer,
      "template.csv",
      new Set(["getting-started-with-typescript-strict-mode"]),
    );
    assert.equal(result.headerErrors.length, 0);
    assert.equal(result.summary.totalRows, 2);
    assert.equal(result.summary.validCount, 1);
    assert.equal(result.summary.invalidCount, 1);
    assert.match(result.invalidRows[0].errors.join(" "), /already exists/);
  });

  it("7. Rejects invalid CSV missing required columns", async () => {
    const badCsv = Buffer.from("foo,bar\n1,2\n", "utf8");
    const result = await parseAndValidateSpreadsheet(badCsv, "bad.csv", new Set());
    assert.ok(result.headerErrors.length >= 1);
    assert.equal(result.summary.validCount, 0);
  });

  it("8. Rejects unsupported spreadsheet file extension", async () => {
    const result = await parseAndValidateSpreadsheet(
      Buffer.from("hello"),
      "malware.exe",
      new Set(),
    );
    assert.equal(result.headerErrors.length, 1);
  });

  it("9. Rejects LIVE status inside bulk import file", async () => {
    const csv = [
      "title,slug,excerpt,content,category,tags,author,featuredImage,metaTitle,metaDescription,keywords,status",
      "Post One,post-one,Excerpt text,<p>Body</p>,Backend,Node,Rishi,/img.jpg,Meta,Desc,kw,LIVE",
    ].join("\n");
    const result = await parseAndValidateSpreadsheet(Buffer.from(csv), "live.csv", new Set());
    assert.equal(result.summary.validCount, 0);
    assert.equal(result.summary.invalidCount, 1);
    assert.match(result.invalidRows[0].errors.join(" "), /LIVE/);
  });

  it("10. Validates real image magic bytes and rejects spoofed files", () => {
    const fakePng = Buffer.from("not actually a png file at all");
    assert.equal(detectImageMagicBytes(fakePng), null);
    assert.equal(validateImageBuffer(fakePng).valid, false);

    const realPngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    assert.equal(detectImageMagicBytes(realPngHeader), "png");
    const check = validateImageBuffer(realPngHeader);
    assert.equal(check.valid, true);
    assert.equal(check.mimeType, "image/png");
  });
});
