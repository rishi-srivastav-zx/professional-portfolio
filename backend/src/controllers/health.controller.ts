import type { Request, Response } from "express";
import { env } from "../config/env.js";

export function getHealthStatus(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: "Backend is running successfully",
    service: "backend",
    status: "healthy",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: Number(process.uptime().toFixed(2)),
  });
}
