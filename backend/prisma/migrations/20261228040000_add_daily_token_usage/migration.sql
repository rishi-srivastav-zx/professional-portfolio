-- V-001: Atomic daily AI token reservation table (prevents TOCTOU race across concurrent requests & instances)
CREATE TABLE IF NOT EXISTS "ai_daily_token_usage" (
    "day_key" TEXT NOT NULL,
    "tokens_used" INTEGER NOT NULL DEFAULT 0,
    "tokens_reserved" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_daily_token_usage_pkey" PRIMARY KEY ("day_key"),
    CONSTRAINT "ai_daily_token_usage_non_negative_chk" CHECK ("tokens_used" >= 0 AND "tokens_reserved" >= 0)
);
