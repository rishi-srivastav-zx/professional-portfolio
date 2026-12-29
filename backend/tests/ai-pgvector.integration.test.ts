import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import { DocumentIngestionService } from "../src/services/ai/ingestion/pipeline.service.js";
import { l2NormalizeVector } from "../src/services/ai/providers/gemini-embedding.provider.js";
import type { EmbeddingProvider } from "../src/services/ai/types.js";
import { PgVectorStore } from "../src/services/ai/vector/pgvector.store.js";

function deterministicVector(seed: number, dims = 768): number[] {
  const raw = Array.from({ length: dims }, (_, i) => Math.sin(seed * 13.37 + i * 0.17) + 0.01);
  return l2NormalizeVector(raw);
}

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

describe("Step 04B Integration — PostgreSQL 18.7 + pgvector 0.8.7 Pipeline", () => {
  const createdDocIds: string[] = [];
  const createdJobIds: string[] = [];

  after(async () => {
    for (const id of createdDocIds) {
      await prisma.aiDocument.deleteMany({ where: { id } }).catch(() => undefined);
    }
    for (const id of createdJobIds) {
      await prisma.ingestionJob.deleteMany({ where: { id } }).catch(() => undefined);
    }
    await prisma.$disconnect();
  });

  it("ingests PDF into pgvector(768), rejects duplicates, queries cosine similarity, retries failures, and cascades delete", async () => {
    let shouldFailEmbedding = false;
    const mockEmbedder: EmbeddingProvider = {
      providerName: "MockGemini",
      modelName: "gemini-embedding-001",
      dimensions: 768,
      async embedDocuments(texts) {
        if (shouldFailEmbedding) {
          throw new Error("Simulated transient embedding failure");
        }
        return texts.map((_, idx) => deterministicVector(idx + 1, 768));
      },
      async embedQuery() {
        return deterministicVector(1, 768);
      },
    };

    const vectorStore = new PgVectorStore({ prisma, dimensions: 768 });
    const service = new DocumentIngestionService({
      prisma,
      embeddingProvider: mockEmbedder,
      vectorStore,
    });

    const uniqueSuffix = Date.now();
    const pdfBuf = buildMinimalPdfBuffer(
      `Integration Test Portfolio Document ${uniqueSuffix}: Built Next.js and PostgreSQL RAG assistant.`,
    );

    // 1. Upload & index document
    const ingested = await service.ingestUploadedDocument({
      buffer: pdfBuf,
      originalName: `integration-${uniqueSuffix}.pdf`,
      declaredMimeType: "application/pdf",
      category: "Test",
    });
    createdDocIds.push(ingested.document.id);
    createdJobIds.push(ingested.job.id);

    assert.equal(ingested.document.status, "INDEXED");
    assert.equal(ingested.job.status, "COMPLETED");
    assert.ok(ingested.chunksCreated >= 1);

    // 2. Verify stored embedding vector actually has 768 dimensions in PostgreSQL
    const dimRows = await prisma.$queryRaw<Array<{ dims: number }>>`
      SELECT vector_dims("embedding")::int AS dims
      FROM "ai_knowledge_chunks"
      WHERE "document_id" = ${ingested.document.id}
    `;
    assert.equal(dimRows.length, ingested.chunksCreated);
    assert.equal(dimRows[0].dims, 768);

    // 3. Duplicate upload must be rejected (409)
    await assert.rejects(
      () =>
        service.ingestUploadedDocument({
          buffer: pdfBuf,
          originalName: `integration-${uniqueSuffix}.pdf`,
          declaredMimeType: "application/pdf",
        }),
      (err: Error & { statusCode?: number }) => err.statusCode === 409,
    );

    // 4. Cosine similarity search returns the indexed chunk with score ~ 1.0
    const matches = await vectorStore.similaritySearch({
      queryEmbedding: deterministicVector(1, 768),
      topK: 3,
      embeddingModel: "gemini-embedding-001",
      embeddingDimensions: 768,
    });
    const ownMatch = matches.find((m) => m.documentId === ingested.document.id);
    assert.ok(ownMatch, "Expected uploaded document chunk in similarity search results");
    assert.ok(ownMatch.score > 0.99, `Expected score > 0.99, got ${ownMatch.score}`);

    // 5. Simulate failed reprocessing, verify existing chunk preserved, then retry succeeds
    shouldFailEmbedding = true;
    await assert.rejects(() =>
      service.ingestUploadedDocument({
        buffer: pdfBuf,
        originalName: `integration-${uniqueSuffix}.pdf`,
        declaredMimeType: "application/pdf",
        forceReprocess: true,
      }),
    );

    const statusAfterFail = await service.getIngestionStatus(ingested.document.id);
    assert.equal(statusAfterFail.status, "FAILED");
    assert.ok(statusAfterFail.latestJob);
    createdJobIds.push(statusAfterFail.latestJob.id);

    // Old chunk must still exist (atomic swap protection!)
    const chunksAfterFail = await prisma.knowledgeChunk.count({
      where: { documentId: ingested.document.id },
    });
    assert.equal(chunksAfterFail, ingested.chunksCreated);

    // Retry the failed job
    shouldFailEmbedding = false;
    const retried = await service.retryDocumentJob(statusAfterFail.latestJob.id);
    assert.equal(retried.document.status, "INDEXED");
    assert.equal(retried.job.status, "COMPLETED");
    assert.equal(retried.chunksCreated, ingested.chunksCreated);

    const chunksAfterRetry = await prisma.knowledgeChunk.count({
      where: { documentId: ingested.document.id },
    });
    assert.equal(chunksAfterRetry, ingested.chunksCreated); // Zero duplicates!

    // 6. Delete document & verify associated chunks are removed
    const del = await service.deleteDocument(ingested.document.id);
    assert.equal(del.deletedChunks, ingested.chunksCreated);
    const remainingChunks = await prisma.knowledgeChunk.count({
      where: { documentId: ingested.document.id },
    });
    assert.equal(remainingChunks, 0);
  });
});
