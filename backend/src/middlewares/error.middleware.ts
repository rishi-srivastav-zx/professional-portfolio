import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: Error & { statusCode?: number; status?: number; type?: string },
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Malformed JSON request body",
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  const statusCode = err.statusCode ?? err.status ?? 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error(`Unhandled error: ${sanitizeErrorMessage(err)}`);
  }

  res.status(statusCode).json({
    success: false,
    message:
      isServerError && env.NODE_ENV === "production"
        ? "Internal server error"
        : isServerError
          ? "Internal server error"
          : err.message || "Request failed",
  });
}
