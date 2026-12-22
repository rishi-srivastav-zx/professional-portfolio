import { PrismaClient } from "@prisma/client";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";
import { env } from "./env.js";

export const DB_MAX_RETRIES = 5;
export const DB_RETRY_DELAY_MS = 2000;

export interface DatabaseConnectResult {
  connected: boolean;
  attempts: number;
}

const globalForPrisma = globalThis as typeof globalThis & {
  __prisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.__prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
    log: [],
  });

if (env.NODE_ENV !== "production") {
  globalForPrisma.__prisma = prisma;
}

let isDatabaseHealthy = false;
let activeConnectionPromise: Promise<DatabaseConnectResult> | null = null;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function getDatabaseHealthState(): boolean {
  return isDatabaseHealthy;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    isDatabaseHealthy = true;
    return true;
  } catch (error) {
    isDatabaseHealthy = false;
    throw error;
  }
}

export async function connectDatabaseWithRetry(options?: {
  maxAttempts?: number;
  retryDelayMs?: number;
  checkFn?: () => Promise<boolean>;
}): Promise<DatabaseConnectResult> {
  if (activeConnectionPromise) {
    return activeConnectionPromise;
  }

  const maxAttempts = options?.maxAttempts ?? DB_MAX_RETRIES;
  const retryDelayMs = options?.retryDelayMs ?? DB_RETRY_DELAY_MS;
  const checkFn = options?.checkFn ?? checkDatabaseConnection;

  activeConnectionPromise = (async (): Promise<DatabaseConnectResult> => {
    const retryDelaySeconds = (retryDelayMs / 1000).toFixed(0);

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      logger.info(`Database connection attempt ${attempt}/${maxAttempts}`);

      try {
        await checkFn();
        isDatabaseHealthy = true;
        logger.success("PostgreSQL database connected!");
        return { connected: true, attempts: attempt };
      } catch (error) {
        isDatabaseHealthy = false;
        const safeReason = sanitizeErrorMessage(error);
        logger.warn(`Database connection failed (${safeReason}).`);

        if (attempt < maxAttempts) {
          logger.info(
            `Retry attempt ${attempt}/${maxAttempts} — retrying in ${retryDelaySeconds} seconds...`,
          );
          await delay(retryDelayMs);
        }
      }
    }

    logger.blank();
    logger.banner("DATABASE CONNECTION");
    logger.blank();
    logger.error(
      `Database connection unavailable after ${maxAttempts} attempts.`,
    );
    logger.error(
      "Check your DATABASE_URL, SSL configuration, network connectivity and Aiven service status.",
    );
    logger.blank();

    return { connected: false, attempts: maxAttempts };
  })().finally(() => {
    activeConnectionPromise = null;
  });

  return activeConnectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  isDatabaseHealthy = false;
  await prisma.$disconnect();
}
