import type { PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { env } from "../../../config/env.js";

export function getUtcDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export interface TokenReservation {
  dayKey: string;
  reservedTokens: number;
  settled: boolean;
}

/**
 * Atomically reserves `reserveTokens` from the UTC daily budget using a single
 * conditional PostgreSQL upsert (`ON CONFLICT ... DO UPDATE ... WHERE`).
 * Prevents TOCTOU races across concurrent requests and multiple backend instances.
 */
export async function tryReserveDailyTokens(params: {
  prisma?: PrismaClient;
  reserveTokens: number;
  dailyLimit?: number;
  dayKey?: string;
}): Promise<TokenReservation | null> {
  const prisma = params.prisma ?? defaultPrisma;
  const dayKey = params.dayKey ?? getUtcDayKey();
  const reserve = Math.max(1, Math.floor(params.reserveTokens));
  const limit = Math.max(1, Math.floor(params.dailyLimit ?? env.AI_DAILY_TOKEN_LIMIT));

  if (reserve > limit) {
    return null;
  }

  const rows = await prisma.$queryRaw<Array<{ day_key: string }>>`
    INSERT INTO "ai_daily_token_usage" ("day_key", "tokens_used", "tokens_reserved", "updated_at")
    VALUES (${dayKey}, 0, ${reserve}, NOW())
    ON CONFLICT ("day_key") DO UPDATE
      SET
        "tokens_reserved" = "ai_daily_token_usage"."tokens_reserved" + ${reserve},
        "updated_at" = NOW()
      WHERE ("ai_daily_token_usage"."tokens_used" + "ai_daily_token_usage"."tokens_reserved" + ${reserve}) <= ${limit}
    RETURNING "day_key"
  `;

  if (rows.length === 0) {
    return null;
  }

  return {
    dayKey,
    reservedTokens: reserve,
    settled: false,
  };
}

/**
 * Finalizes a reservation exactly once: releases `reservedTokens` and adds `actualTokens`.
 * Safe against double-settle and never produces negative counters.
 */
export async function settleDailyTokenReservation(
  reservation: TokenReservation,
  actualTokens: number,
  prisma: PrismaClient = defaultPrisma,
): Promise<void> {
  if (reservation.settled) return;
  reservation.settled = true;

  const actual = Math.max(0, Math.floor(actualTokens));
  await prisma.$executeRaw`
    UPDATE "ai_daily_token_usage"
    SET
      "tokens_reserved" = GREATEST(0, "tokens_reserved" - ${reservation.reservedTokens}),
      "tokens_used" = "tokens_used" + ${actual},
      "updated_at" = NOW()
    WHERE "day_key" = ${reservation.dayKey}
  `;
}

/**
 * Releases an unused reservation (e.g., on failure or client abort) exactly once.
 */
export async function releaseDailyTokenReservation(
  reservation: TokenReservation,
  prisma: PrismaClient = defaultPrisma,
): Promise<void> {
  if (reservation.settled) return;
  reservation.settled = true;

  await prisma.$executeRaw`
    UPDATE "ai_daily_token_usage"
    SET
      "tokens_reserved" = GREATEST(0, "tokens_reserved" - ${reservation.reservedTokens}),
      "updated_at" = NOW()
    WHERE "day_key" = ${reservation.dayKey}
  `;
}
