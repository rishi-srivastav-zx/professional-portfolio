import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import { updateAiConfiguration } from "../src/services/ai/config.service.js";
import {
  claimIngestionJob,
  CmsKnowledgeSyncService,
} from "../src/services/ai/ingestion/cms-sync.service.js";
import { l2NormalizeVector } from "../src/services/ai/providers/gemini-embedding.provider.js";
import { RagRetrievalService } from "../src/services/ai/retrieval/retriever.service.js";
import type { EmbeddingProvider } from "../src/services/ai/types.js";
import { PgVectorStore } from "../src/services/ai/vector/pgvector.store.js";

function deterministicVector(seed: number, dims = 768): number[] {
  return l2NormalizeVector(
    Array.from({ length: dims }, (_, i) => Math.sin(seed * 7.3 + i * 0.13) + 0.01),
  );
}

describe("Step 04D Integration — CMS-to-Knowledge Sync, Claiming, Retrieval & Config Guards", () => {
  let testProjectId: string | null = null;
  let testJobId: string | null = null;

  after(async () => {
    if (testJobId) {
      await prisma.ingestionJob.deleteMany({ where: { id: testJobId } }).catch(() => undefined);
    }
    if (testProjectId) {
      await prisma.knowledgeSource
        .deleteMany({
          where: { externalEntityType: "PROJECT", externalEntityId: testProjectId },
        })
        .catch(() => undefined);
      await prisma.project.deleteMany({ where: { id: testProjectId } }).catch(() => undefined);
    }
    await prisma.$disconnect();
  });

  it("syncs published project, skips unchanged, re-indexes updates, deactivates unpublished, cleans up deletes, and claims jobs atomically", async () => {
    let embedCalls = 0;
    const mockEmbedder: EmbeddingProvider = {
      providerName: "MockGemini",
      modelName: "gemini-embedding-001",
      dimensions: 768,
      async embedDocuments(texts) {
        embedCalls += 1;
        return texts.map(() => deterministicVector(88, 768));
      },
      async embedQuery() {
        return deterministicVector(88, 768);
      },
    };

    const vectorStore = new PgVectorStore({ prisma, dimensions: 768 });
    const syncService = new CmsKnowledgeSyncService({
      prisma,
      embeddingProvider: mockEmbedder,
      vectorStore,
    });
    const retriever = new RagRetrievalService({
      prisma,
      embeddingProvider: mockEmbedder,
      vectorStore,
    });

    const suffix = Date.now();
    const project = await prisma.project.create({
      data: {
        title: `SyncTest Project ${suffix}`,
        slug: `synctest-project-${suffix}`,
        description: "End-to-end CMS to pgvector sync test project.",
        longDescription: "Uses Next.js, Express, Prisma, and PostgreSQL pgvector.",
        category: "Full Stack",
        technologies: ["Next.js", "PostgreSQL"],
        thumbnail: "",
        status: "published",
      },
    });
    testProjectId = project.id;

    // 1. Initial sync indexes the published project
    const first = await syncService.syncEntity({
      entityType: "PROJECT",
      entityId: project.id,
      triggeredBy: "MANUAL",
    });
    assert.equal(first.action, "indexed");
    assert.ok(first.sourceId);
    assert.equal(embedCalls, 1);

    // 2. Duplicate/unchanged sync skips embedding call completely
    const second = await syncService.syncEntity({
      entityType: "PROJECT",
      entityId: project.id,
      triggeredBy: "AUTO_SYNC",
    });
    assert.equal(second.action, "skipped");
    assert.equal(embedCalls, 1);

    // 3. Retrieval service returns the synced CMS project
    const hits = await retriever.retrieve({
      query: `SyncTest Project ${suffix}`,
      topK: 3,
      minScore: 0.35,
      hybridSearch: true,
      embeddingModel: "gemini-embedding-001",
      embeddingDimensions: 768,
    });
    assert.ok(hits.some((h) => h.knowledgeSourceId === first.sourceId));

    // 4. Updating CMS record triggers re-index with zero duplicate chunks
    await prisma.project.update({
      where: { id: project.id },
      data: { longDescription: "Updated description with hybrid RRF search." },
    });
    const third = await syncService.syncEntity({
      entityType: "PROJECT",
      entityId: project.id,
      triggeredBy: "AUTO_SYNC",
    });
    assert.equal(third.action, "indexed");
    assert.equal(embedCalls, 2);
    const chunkCountAfterUpdate = await prisma.knowledgeChunk.count({
      where: { knowledgeSourceId: first.sourceId },
    });
    assert.equal(chunkCountAfterUpdate, third.chunksCount);

    // 5. Unpublishing deactivates chunks so public retrieval stops returning it
    await prisma.project.update({
      where: { id: project.id },
      data: { status: "draft" },
    });
    const unpub = await syncService.syncEntity({
      entityType: "PROJECT",
      entityId: project.id,
      triggeredBy: "AUTO_SYNC",
    });
    assert.equal(unpub.action, "unpublished");
    const activeChunks = await prisma.knowledgeChunk.count({
      where: { knowledgeSourceId: first.sourceId, isActive: true },
    });
    assert.equal(activeChunks, 0);

    // 6. Deleting CMS record cleans up KnowledgeSource and cascades chunks
    await prisma.project.delete({ where: { id: project.id } });
    const del = await syncService.syncEntity({
      entityType: "PROJECT",
      entityId: project.id,
      triggeredBy: "AUTO_SYNC",
    });
    assert.equal(del.action, "deleted");
    testProjectId = null;

    const leftoverChunks = await prisma.knowledgeChunk.count({
      where: { knowledgeSourceId: first.sourceId },
    });
    assert.equal(leftoverChunks, 0);

    // 7. Multi-instance-safe conditional job claim allows only ONE winner
    const queuedJob = await prisma.ingestionJob.create({
      data: {
        sourceTitle: `Claim Test ${suffix}`,
        sourceType: "KNOWLEDGE",
        status: "QUEUED",
        stage: "INGEST",
      },
    });
    testJobId = queuedJob.id;

    const [claimA, claimB] = await Promise.all([
      claimIngestionJob(prisma, queuedJob.id),
      claimIngestionJob(prisma, queuedJob.id),
    ]);
    assert.equal(Number(claimA) + Number(claimB), 1);

    // 8. Efficient KB stats endpoint returns valid aggregate counts
    const stats = await syncService.getKnowledgeBaseStats();
    assert.equal(typeof stats.sources.total, "number");
    assert.equal(typeof stats.chunks.total, "number");
    assert.equal(typeof stats.jobs.completed, "number");

    // 9. Config guard blocks embeddingModel change without confirmReindex: true
    await assert.rejects(
      () => updateAiConfiguration({ embeddingModel: "other-embedding-model" }, { prisma }),
      (err: Error & { statusCode?: number }) => err.statusCode === 409,
    );
  });
});
