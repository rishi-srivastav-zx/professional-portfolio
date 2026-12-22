import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

function isAllowedOrigin(origin: string): boolean {
  try {
    const normalized = new URL(origin).origin;
    return env.ALLOWED_ORIGINS.includes(normalized);
  } catch {
    return false;
  }
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates that state-changing requests with an Origin header come from an
 * explicitly allowlisted origin (mitigates login-CSRF and cross-origin abuse).
 */
export function verifyOrigin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const originHeader = req.get("origin");
  if (originHeader && !isAllowedOrigin(originHeader)) {
    res.status(403).json({
      success: false,
      message: "Cross-origin request blocked",
    });
    return;
  }

  next();
}

/**
 * Double-submit cookie CSRF protection for authenticated cookie-based mutations.
 * Requires the `x-csrf-token` header to match the CSRF cookie using constant-time comparison.
 */
export function verifyCsrfToken(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const originHeader = req.get("origin");
  if (originHeader && !isAllowedOrigin(originHeader)) {
    res.status(403).json({
      success: false,
      message: "Cross-origin request blocked",
    });
    return;
  }

  const cookieToken = req.cookies?.[env.CSRF_COOKIE_NAME];
  const headerToken = req.get("x-csrf-token");

  if (
    typeof cookieToken !== "string" ||
    cookieToken.length === 0 ||
    typeof headerToken !== "string" ||
    headerToken.length === 0 ||
    !timingSafeMatch(cookieToken, headerToken)
  ) {
    res.status(403).json({
      success: false,
      message: "Invalid or missing CSRF token",
    });
    return;
  }

  next();
}
