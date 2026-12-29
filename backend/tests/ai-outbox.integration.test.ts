import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import {
  claimDueOutboxEvents,
  enqueueSyncOutboxEvent,
  processDueOutboxBatch,
} from "../src/services/ai/ingestion/outbox-worker.service.js";

describe("Step 05 Phase B–C Integration — Transactional Outbox & Distributed Safety", () => {
  const createdIds: string[] = [];

  after(async () => {
    for (const id of createdIds) {
      await prisma.syncOutboxEvent.deleteMany({ where: { id } }).catch(() => undefined);
    }
    await prisma.$disconnect();
  });

  it("deduplicates pending events, prevents double claiming, recovers expired leases, and dead-letters exhausted failures", async () => {
    const suffix = Date.now();
    const entityId = `outbox-test-${suffix}`;

    // 1. Enqueue twice → collapses into a single PENDING event
    const id1 = await enqueueSyncOutboxEvent(prisma, {
      entityType: "PROJECT",
      entityId,
      operation: "UPSERT",
    });
    createdIds.push(id1);

    const id2 = await enqueueSyncOutboxEvent(prisma, {
      entityType: "PROJECT",
      entityId,
      operation: "UPSERT",
    });
    assert.equal(id1, id2);

    // 2. Concurrent claim across two simulated workers → strictly ONE claims it
    const [workerA, workerB] = await Promise.all([
      claimDueOutboxEvents(prisma, "worker-A", 1),
      claimDueOutboxEvents(prisma, "worker-B", 1),
    ]);
    const claimedA = workerA.filter((e) => e.id === id1).length;
    const claimedB = workerB.filter((e) => e.id === id1).length;
    assert.equal(claimedA + claimedB, 1);

    // 3. Simulate expired lease → worker-C can reclaim it
    await prisma.syncOutboxEvent.update({
      where: { id: id1 },
      data: {
        status: "PROCESSING",
        lockedBy: "crashed-worker",
        leaseExpiresAt: new Date(Date.now() - 60_000),
        attempts: 4,
        maxAttempts: 5,
      },
    });

    // 4. Exhausted failure transitions cleanly to DEAD_LETTER
    await processDueOutboxBatch({
      prisma,
      workerId: "worker-C",
      batchSize: 5,
      syncService: {
        async syncEntity() {
          throw new Error("Simulated permanent downstream failure");
        },
        async deleteEntitySource() {
          return false;
        },
      },
    });

    const finalRow = await prisma.syncOutboxEvent.findUniqueOrThrow({ where: { id: id1 } });
    assert.equal(finalRow.status, "DEAD_LETTER");
    assert.equal(finalRow.attempts, 5);
    assert.equal(finalRow.lockedBy, null);
    assert.match(finalRow.lastError ?? "", /Simulated permanent downstream failure/);
  });
});
