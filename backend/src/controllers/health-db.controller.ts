import type { Request, Response } from "express";
import { checkDatabaseConnection } from "../config/database.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";

export async function getDatabaseHealth(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    await checkDatabaseConnection();

    res.status(200).json({
      success: true,
      service: "database",
      status: "connected",
      provider: "Aiven PostgreSQL",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.warn(
      `Database health check failed: ${sanitizeErrorMessage(error)}`,
    );

    res.status(503).json({
      success: false,
      service: "database",
      status: "disconnected",
      provider: "Aiven PostgreSQL",
      message: "Database is currently unavailable",
      timestamp: new Date().toISOString(),
    });
  }
}
