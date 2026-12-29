import type { Server } from "node:http";
import { app } from "./app.js";
import {
  connectDatabaseWithRetry,
  disconnectDatabase,
} from "./config/database.js";
import { env } from "./config/env.js";
import { outboxWorker } from "./services/ai/ingestion/outbox-worker.service.js";
import { recoverStaleIngestionJobs } from "./services/ai/ingestion/pipeline.service.js";
import { logger, sanitizeErrorMessage } from "./utils/logger.js";

let server: Server | null = null;
let isShuttingDown = false;
let signalsRegistered = false;

async function startServer(): Promise<void> {
  if (server) {
    return;
  }

  logger.blank();
  logger.banner("BACKEND STARTUP");
  logger.blank();
  logger.info("Starting Express server...");

  await new Promise<void>((resolve) => {
    const httpServer = app.listen(env.PORT, () => {
      resolve();
    });
    server = httpServer;

    httpServer.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        logger.error(`Port ${env.PORT} is already in use.`);
      } else {
        logger.error(`Server failed to start: ${sanitizeErrorMessage(error)}`);
      }
      process.exit(1);
    });
  });

  logger.info("Checking PostgreSQL connection...");
  logger.blank();

  const dbResult = await connectDatabaseWithRetry();

  logger.blank();
  if (dbResult.connected) {
    logger.info("Database Provider: Aiven PostgreSQL");
    logger.info("Prisma Client: Initialized");
    logger.info("Database Health: Healthy");
    await recoverStaleIngestionJobs().catch((error) => {
      logger.warn(
        `Stale ingestion job recovery skipped: ${sanitizeErrorMessage(error)}`,
      );
    });
    outboxWorker.start();
    logger.blank();
    logger.success(`Backend running on http://localhost:${env.PORT}`);
  } else {
    logger.info("Database Provider: Aiven PostgreSQL");
    logger.info("Prisma Client: Initialized");
    logger.warn("Database Health: Unhealthy (degraded mode)");
    logger.warn(
      `Express server listening on http://localhost:${env.PORT} (GET /api/health active, GET /api/health/db returns 503)`,
    );
  }
  logger.blank();
  logger.divider();
}

async function shutdown(signal: string, exitCode = 0): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  logger.blank();
  logger.info(`Received ${signal}. Shutting down gracefully (exitCode=${exitCode})...`);

  const forceExitTimer = setTimeout(() => {
    logger.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
      logger.info("HTTP server closed cleanly.");
    }

    await outboxWorker.stop();
    await disconnectDatabase();
    logger.info("Prisma Client disconnected cleanly.");
    clearTimeout(forceExitTimer);
    process.exit(exitCode);
  } catch (error) {
    logger.error(`Error during shutdown: ${sanitizeErrorMessage(error)}`);
    clearTimeout(forceExitTimer);
    process.exit(1);
  }
}

if (!signalsRegistered) {
  signalsRegistered = true;
  process.on("SIGINT", () => {
    void shutdown("SIGINT", 0);
  });
  process.on("SIGTERM", () => {
    void shutdown("SIGTERM", 0);
  });
  process.on("unhandledRejection", (reason) => {
    logger.error(`Unhandled promise rejection: ${sanitizeErrorMessage(reason)}`);
    void shutdown("unhandledRejection", 1);
  });
  process.on("uncaughtException", (error) => {
    logger.error(`Uncaught exception: ${sanitizeErrorMessage(error)}`);
    void shutdown("uncaughtException", 1);
  });
}

void startServer();
