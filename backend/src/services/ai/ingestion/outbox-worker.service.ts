import crypto from "node:crypto";
import type { OutboxOperation, Prisma, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { logger, sanitizeErrorMessage } from "../../../utils/logger.js";
import { aiMetrics } from "../metrics.js";
import {
  CmsKnowledgeSyncService,
  type CmsEntityType,
} from "./cms-sync.service.js";

const DEFAULT_LEASE_MS = 2 * 60 * 1000;
const DEFAULT_POLL_INTERVAL_MS = 15_000;
const BASE_RETRY_DELAY_MS = 2_000;

export interface ClaimedOutboxEvent {
  id: string;
  entity_type: string;
  entity_id: string;
  operation: OutboxOperation;
  attempts: number;
  max_attempts: number;
}

/**
 * Writes a durable synchronization event inside the caller's Prisma transaction
 * so the CMS write and the sync intent commit atomically (zero lost events on crash).
 */
export async function enqueueSyncOutboxEvent(
  tx: Prisma.TransactionClient | PrismaClient,
  params: {
    entityType: CmsEntityType;
    entityId: string;
    operation: OutboxOperation;
  },
): Promise<string> {
  // Collapse redundant pending events for the same entity to prevent duplicate work
  const existingPending = await tx.syncOutboxEvent.findFirst({
    where: {
      entityType: params.entityType,
      entityId: params.entityId,
      status: "PENDING",
    },
    select: { id: true },
  });

  if (existingPending) {
    await tx.syncOutboxEvent.update({
      where: { id: existingPending.id },
      data: {
        operation: params.operation,
        nextRetryAt: new Date(),
      },
    });
    return existingPending.id;
  }

  const created = await tx.syncOutboxEvent.create({
    data: {
      entityType: params.entityType,
      entityId: params.entityId,
      operation: params.operation,
      status: "PENDING",
      nextRetryAt: new Date(),
    },
    select: { id: true },
  });

  return created.id;
}

/**
 * Distributed-safe atomic lease claim using PostgreSQL `FOR UPDATE SKIP LOCKED`.
 * Picks PENDING/FAILED events whose nextRetryAt is due OR PROCESSING events whose lease expired.
 */
export async function claimDueOutboxEvents(
  prisma: PrismaClient,
  workerId: string,
  batchSize = 5,
  leaseMs = DEFAULT_LEASE_MS,
): Promise<ClaimedOutboxEvent[]> {
  const leaseUntil = new Date(Date.now() + leaseMs);
  const safeLimit = Math.max(1, Math.min(25, Math.floor(batchSize)));

  const rows = await prisma.$queryRaw<ClaimedOutboxEvent[]>`
    WITH candidates AS (
      SELECT "id"
      FROM "ai_sync_outbox_events"
      WHERE (
        ("status" IN ('PENDING', 'FAILED') AND "next_retry_at" <= NOW())
        OR ("status" = 'PROCESSING' AND "lease_expires_at" IS NOT NULL AND "lease_expires_at" <= NOW())
      )
      AND "attempts" < "max_attempts"
      ORDER BY "created_at" ASC
      LIMIT ${safeLimit}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE "ai_sync_outbox_events" AS target
    SET
      "status" = 'PROCESSING',
      "locked_by" = ${workerId},
      "lease_expires_at" = ${leaseUntil},
      "attempts" = target."attempts" + 1,
      "updated_at" = NOW()
    FROM candidates
    WHERE target."id" = candidates."id"
    RETURNING
      target."id",
      target."entity_type",
      target."entity_id",
      target."operation",
      target."attempts",
      target."max_attempts"
  `;

  return rows;
}

export async function processDueOutboxBatch(options?: {
  prisma?: PrismaClient;
  syncService?: Pick<CmsKnowledgeSyncService, "syncEntity" | "deleteEntitySource">;
  workerId?: string;
  batchSize?: number;
}): Promise<{ claimed: number; completed: number; failed: number; deadLettered: number }> {
  const prisma = options?.prisma ?? defaultPrisma;
  const syncService = options?.syncService ?? new CmsKnowledgeSyncService({ prisma });
  const workerId = options?.workerId ?? `worker-${process.pid}-${crypto.randomBytes(4).toString("hex")}`;

  const claimed = await claimDueOutboxEvents(prisma, workerId, options?.batchSize ?? 5);
  let completed = 0;
  let failed = 0;
  let deadLettered = 0;

  for (const event of claimed) {
    try {
      const entityType = event.entity_type as CmsEntityType;
      if (event.operation === "DELETE") {
        await syncService.deleteEntitySource(entityType, event.entity_id);
      } else {
        await syncService.syncEntity({
          entityType,
          entityId: event.entity_id,
          triggeredBy: "AUTO_SYNC",
        });
      }

      // Guard update by workerId so an expired-lease worker cannot overwrite a newer winner
      await prisma.syncOutboxEvent.updateMany({
        where: { id: event.id, lockedBy: workerId },
        data: {
          status: "COMPLETED",
          processedAt: new Date(),
          lockedBy: null,
          leaseExpiresAt: null,
          lastError: null,
        },
      });
      aiMetrics.recordOutboxResult("completed");
      completed += 1;
    } catch (err) {
      const safeError = sanitizeErrorMessage(err).slice(0, 400);
      const exhausted = event.attempts >= event.max_attempts;
      const delayMs = BASE_RETRY_DELAY_MS * Math.pow(2, Math.min(event.attempts, 6));

      await prisma.syncOutboxEvent.updateMany({
        where: { id: event.id, lockedBy: workerId },
        data: {
          status: exhausted ? "DEAD_LETTER" : "FAILED",
          lockedBy: null,
          leaseExpiresAt: null,
          nextRetryAt: new Date(Date.now() + delayMs),
          lastError: safeError,
        },
      });

      if (exhausted) {
        aiMetrics.recordOutboxResult("dead_letter");
        deadLettered += 1;
        logger.error(
          `Outbox event ${event.id} (${event.entity_type}:${event.entity_id}) moved to DEAD_LETTER: ${safeError}`,
        );
      } else {
        aiMetrics.recordOutboxResult("failed");
        failed += 1;
      }
    }
  }

  return { claimed: claimed.length, completed, failed, deadLettered };
}

export class OutboxWorker {
  public readonly workerId: string;
  private readonly pollIntervalMs: number;
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private isTicking = false;
  private activeTickPromise: Promise<void> | null = null;
  private lastTickAt: Date | null = null;

  constructor(pollIntervalMs = DEFAULT_POLL_INTERVAL_MS) {
    this.workerId = `outbox-${process.pid}-${crypto.randomBytes(4).toString("hex")}`;
    this.pollIntervalMs = pollIntervalMs;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.timer = setInterval(() => {
      void this.tick();
    }, this.pollIntervalMs);
    this.timer.unref?.();
    void this.tick();
    logger.info(`AI Sync Outbox worker started (${this.workerId}).`);
  }

  public nudge(): void {
    if (!this.isRunning) return;
    setImmediate(() => {
      void this.tick();
    });
  }

  public async tick(): Promise<void> {
    if (!this.isRunning || this.isTicking) return;
    this.isTicking = true;
    this.lastTickAt = new Date();
    const run = (async () => {
      try {
        await processDueOutboxBatch({ workerId: this.workerId });
      } catch (err) {
        logger.warn(`Outbox worker tick error: ${sanitizeErrorMessage(err)}`);
      } finally {
        this.isTicking = false;
        this.activeTickPromise = null;
      }
    })();
    this.activeTickPromise = run;
    await run;
  }

  public async stop(timeoutMs = 5_000): Promise<void> {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.activeTickPromise) {
      await Promise.race([
        this.activeTickPromise,
        new Promise<void>((resolve) => {
          const t = setTimeout(resolve, timeoutMs);
          t.unref?.();
        }),
      ]);
    }
  }

  public health() {
    return {
      running: this.isRunning,
      workerId: this.workerId,
      lastTickAt: this.lastTickAt?.toISOString() ?? null,
    };
  }
}

export const outboxWorker = new OutboxWorker();
