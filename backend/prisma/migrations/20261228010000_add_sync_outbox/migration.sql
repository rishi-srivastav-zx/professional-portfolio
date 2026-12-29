-- Step 05: Durable Transactional Outbox for CMS-to-Knowledge Synchronization
CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DEAD_LETTER');
CREATE TYPE "OutboxOperation" AS ENUM ('UPSERT', 'DELETE');

CREATE TABLE "ai_sync_outbox_events" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "operation" "OutboxOperation" NOT NULL DEFAULT 'UPSERT',
    "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 5,
    "locked_by" TEXT,
    "lease_expires_at" TIMESTAMP(3),
    "next_retry_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_error" TEXT,
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_sync_outbox_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_sync_outbox_events_status_next_retry_at_lease_expires_at_idx"
  ON "ai_sync_outbox_events"("status", "next_retry_at", "lease_expires_at");
CREATE INDEX "ai_sync_outbox_events_entity_type_entity_id_idx"
  ON "ai_sync_outbox_events"("entity_type", "entity_id");
