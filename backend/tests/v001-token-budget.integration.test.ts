import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import {
  releaseDailyTokenReservation,
  settleDailyTokenReservation,
  tryReserveDailyTokens,
} from "../src/services/ai/chat/token-budget.service.js";

describe("V-001 Integration — Atomic PostgreSQL Daily Token Reservation", () => {
  const testDayKey = `2099-12-${String(Math.floor(Math.random() * 20) + 10)}`;

  after(async () => {
    await prisma.$executeRaw`
      DELETE FROM "ai_daily_token_usage" WHERE "day_key" = ${testDayKey}
    `.catch(() => undefined);
    await prisma.$disconnect();
  });

  it("allows strictly 1 of 5 concurrent reservations near the daily limit, settles once, releases cleanly, and never goes negative", async () => {
    const dailyLimit = 1000;
    const perRequest = 600;

    // 5 concurrent requests compete for 1000 tokens (each needs 600) → strictly 1 MUST win
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        tryReserveDailyTokens({
          prisma,
          dayKey: testDayKey,
          reserveTokens: perRequest,
          dailyLimit,
        }),
      ),
    );

    const winners = results.filter((r) => r !== null);
    assert.equal(winners.length, 1, `Expected strictly 1 winner, got ${winners.length}`);

    const winner = winners[0]!;
    // Settle actual usage (420) twice → idempotent second settle ignored
    await settleDailyTokenReservation(winner, 420, prisma);
    await settleDailyTokenReservation(winner, 999, prisma);

    const [afterSettle] = await prisma.$queryRaw<
      Array<{ tokens_used: number; tokens_reserved: number }>
    >`
      SELECT "tokens_used", "tokens_reserved"
      FROM "ai_daily_token_usage"
      WHERE "day_key" = ${testDayKey}
    `;
    assert.equal(afterSettle.tokens_used, 420);
    assert.equal(afterSettle.tokens_reserved, 0);

    // Reserve another 500 (420 + 500 = 920 <= 1000), then release (simulating abort/failure)
    const r2 = await tryReserveDailyTokens({
      prisma,
      dayKey: testDayKey,
      reserveTokens: 500,
      dailyLimit,
    });
    assert.ok(r2);
    await releaseDailyTokenReservation(r2, prisma);
    await releaseDailyTokenReservation(r2, prisma); // duplicate release safe

    const [afterRelease] = await prisma.$queryRaw<
      Array<{ tokens_used: number; tokens_reserved: number }>
    >`
      SELECT "tokens_used", "tokens_reserved"
      FROM "ai_daily_token_usage"
      WHERE "day_key" = ${testDayKey}
    `;
    assert.equal(afterRelease.tokens_used, 420);
    assert.equal(afterRelease.tokens_reserved, 0);

    // Oversized reservation (> remaining 580) is atomically rejected
    const r3 = await tryReserveDailyTokens({
      prisma,
      dayKey: testDayKey,
      reserveTokens: 600,
      dailyLimit,
    });
    assert.equal(r3, null);
  });
});
