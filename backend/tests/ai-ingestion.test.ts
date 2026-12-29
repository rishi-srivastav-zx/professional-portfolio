import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { chunkDocumentSections, estimateTokenCount } from "../src/services/ai/ingestion/chunker.js";
import { extractDocxDocument, extractPdfDocument } from "../src/services/ai/ingestion/extractors.js";
import {
  GeminiEmbeddingProvider,
  l2NormalizeVector,
  validateEmbeddingVector,
  type GeminiClientLike,
} from "../src/services/ai/providers/gemini-embedding.provider.js";
import {
  sanitizeOriginalFileName,
  validateDocumentUpload,
} from "../src/utils/documentValidation.js";

/**
 * Generates a minimal valid single-page PDF containing readable text (no external deps).
 */
function buildMinimalPdfBuffer(text: string): Buffer {
  const escaped = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const contentStream = `BT /F1 12 Tf 72 720 Td (${escaped}) Tj ET`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >> endobj\n",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    `5 0 obj << /Length ${Buffer.byteLength(contentStream, "ascii")} >> stream\n${contentStream}\nendstream endobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }

  const xrefStart = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, "ascii");
}

/**
 * Builds a minimal valid uncompressed ZIP buffer containing required DOCX XML parts.
 */
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildMinimalZip(entries: Array<{ name: string; content: string }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const dataBuf = Buffer.from(entry.content, "utf8");
    const crc = crc32(dataBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, nameBuf, dataBuf);
    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

function buildMinimalDocxBuffer(heading: string, paragraph: string): Buffer {
  return buildMinimalZip([
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
    },
    {
      name: "word/document.xml",
      content: `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>${heading}</w:t></w:r></w:p>
    <w:p><w:r><w:t>${paragraph}</w:t></w:r></w:p>
  </w:body>
</w:document>`,
    },
  ]);
}

async function withTestServer(run: (baseUrl: string) => Promise<void>): Promise<void> {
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

describe("Step 04B — Document Validation, Extraction, Chunking, Embeddings & Auth", () => {
  it("1. Sanitizes path traversal attempts from filenames", () => {
    assert.equal(sanitizeOriginalFileName("../../etc/passwd.pdf"), "passwd.pdf");
    assert.equal(sanitizeOriginalFileName("C:\\Users\\test\\resume.docx"), "resume.docx");
  });

  it("2. Rejects empty, unsupported, mismatched MIME, and spoofed files", () => {
    assert.equal(
      validateDocumentUpload({ buffer: Buffer.alloc(0), originalName: "empty.pdf" }).valid,
      false,
    );
    assert.equal(
      validateDocumentUpload({
        buffer: Buffer.from("hello world"),
        originalName: "notes.exe",
      }).valid,
      false,
    );
    assert.equal(
      validateDocumentUpload({
        buffer: Buffer.from("not a real pdf"),
        originalName: "fake.pdf",
        declaredMimeType: "application/pdf",
      }).valid,
      false,
    );
    const pdfBuf = buildMinimalPdfBuffer("Valid PDF");
    assert.equal(
      validateDocumentUpload({
        buffer: pdfBuf,
        originalName: "wrong.docx",
        declaredMimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }).valid,
      false,
    );
    assert.equal(
      validateDocumentUpload({
        buffer: pdfBuf,
        originalName: "valid.pdf",
        declaredMimeType: "application/pdf",
        maxBytes: 10,
      }).valid,
      false,
    );
  });

  it("3. Extracts readable text and page metadata from a valid PDF", async () => {
    const pdfBuf = buildMinimalPdfBuffer("Rishi Srivastav Full Stack Engineer Portfolio");
    const result = await extractPdfDocument(pdfBuf);
    assert.equal(result.status, "success");
    assert.equal(result.fileType, "PDF");
    assert.equal(result.pageCount, 1);
    assert.equal(result.sections[0]?.pageNumber, 1);
    assert.match(result.text, /Rishi Srivastav/i);
  });

  it("4. Rejects empty or corrupted PDF buffers cleanly", async () => {
    const corrupt = await extractPdfDocument(Buffer.from("%PDF-1.4 corrupted garbage"));
    assert.equal(corrupt.status, "failed");
    assert.ok(corrupt.error);

    const emptyPdf = buildMinimalPdfBuffer("   ");
    const emptyRes = await extractPdfDocument(emptyPdf);
    assert.equal(emptyRes.status, "failed");
    assert.match(emptyRes.error ?? "", /empty|image-only/i);
  });

  it("5. Extracts headings and paragraphs from a valid DOCX buffer", async () => {
    const docxBuf = buildMinimalDocxBuffer(
      "Experience Summary",
      "Built scalable Next.js, Node.js, and PostgreSQL applications with REST APIs.",
    );
    const valid = validateDocumentUpload({
      buffer: docxBuf,
      originalName: "resume.docx",
      declaredMimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    assert.equal(valid.valid, true);

    const result = await extractDocxDocument(docxBuf);
    assert.equal(result.status, "success");
    assert.equal(result.fileType, "DOCX");
    assert.match(result.text, /Experience Summary/);
    assert.match(result.text, /PostgreSQL/);
  });

  it("6. Rejects malformed DOCX buffers cleanly", async () => {
    const bad = await extractDocxDocument(Buffer.from("not a zip archive"));
    assert.equal(bad.status, "failed");
    assert.ok(bad.error);
  });

  it("7. Chunks long sections with overlap, preserves headings/pages, and deduplicates", () => {
    const sentence =
      "Rishi Srivastav engineers resilient full-stack applications using Next.js, Express, and PostgreSQL. ";
    const longText = sentence.repeat(12);

    const chunks = chunkDocumentSections(
      [
        { index: 0, pageNumber: 1, heading: "Architecture", text: longText },
        { index: 1, pageNumber: 1, heading: "Architecture", text: "Short unique note." },
        { index: 2, pageNumber: 1, heading: "Architecture", text: "Short unique note." },
      ],
      { chunkSize: 100, chunkOverlap: 20, baseMetadata: { fileName: "test.pdf" } },
    );

    assert.ok(chunks.length >= 3, `Expected >= 3 chunks, got ${chunks.length}`);
    assert.equal(chunks[0].chunkIndex, 0);
    assert.equal(chunks[chunks.length - 1].chunkIndex, chunks.length - 1);
    assert.equal(chunks[0].metadata.pageNumber, 1);
    assert.equal(chunks[0].metadata.heading, "Architecture");
    assert.ok(estimateTokenCount(chunks[0].content) > 0);
    // Duplicate "Short unique note." must appear only once
    const shortMatches = chunks.filter((c) => c.content.includes("Short unique note."));
    assert.equal(shortMatches.length, 1);
  });

  it("8. Validates L2 normalization, exact 768 dims, and rejects malformed embeddings", async () => {
    const raw = Array.from({ length: 768 }, () => 3);
    const norm = l2NormalizeVector(raw);
    const magnitude = Math.sqrt(norm.reduce((s, v) => s + v * v, 0));
    assert.ok(Math.abs(magnitude - 1) < 1e-6);

    assert.throws(() => validateEmbeddingVector([0.1, 0.2], 768));
    assert.throws(() =>
      validateEmbeddingVector(
        Array.from({ length: 768 }, (_, i) => (i === 10 ? Number.NaN : 0.1)),
        768,
      ),
    );

    let calls = 0;
    const mockClient: GeminiClientLike = {
      models: {
        async embedContent(params) {
          calls += 1;
          assert.equal(params.model, "gemini-embedding-001");
          assert.equal(params.config?.outputDimensionality, 768);
          if (calls === 1) {
            const err = new Error("429 Too Many Requests") as Error & { status: number };
            err.status = 429;
            throw err;
          }
          const items = Array.isArray(params.contents) ? params.contents : [params.contents];
          return {
            embeddings: items.map(() => ({
              values: Array.from({ length: 768 }, (_, i) => (i + 1) * 0.01),
            })),
          };
        },
      },
    };

    const provider = new GeminiEmbeddingProvider({
      apiKey: "test-key",
      dimensions: 768,
      retryBaseDelayMs: 1,
      client: mockClient,
    });

    const [vec] = await provider.embedDocuments(["Hello portfolio"]);
    assert.equal(calls, 2); // retried once after 429
    assert.equal(vec.length, 768);
    const mag = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
    assert.ok(Math.abs(mag - 1) < 1e-6);
  });

  it("9. Blocks unauthenticated access to all AI admin endpoints (401)", async () => {
    await withTestServer(async (baseUrl) => {
      const statsRes = await fetch(`${baseUrl}/api/ai/admin/ingestion/stats`);
      assert.equal(statsRes.status, 401);

      const listRes = await fetch(`${baseUrl}/api/ai/admin/documents`);
      assert.equal(listRes.status, 401);

      const uploadRes = await fetch(`${baseUrl}/api/ai/admin/documents`, {
        method: "POST",
      });
      assert.equal(uploadRes.status, 401);
    });
  });
});
