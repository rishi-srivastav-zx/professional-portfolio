import {
  rateLimit,
  type RateLimitRequestHandler,
  type Store,
} from "express-rate-limit";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

export interface LoginRateLimiterOptions {
  windowMs?: number;
  max?: number;
  store?: Store;
}

/**
 * Factory for login brute-force protection middleware.
 *
 * Uses express-rate-limit's default IPv6-safe `req.ip` key generator
 * (which only trusts proxy headers when Express `trust proxy` is explicitly
 * configured via TRUST_PROXY). Supports passing a distributed Store
 * (e.g., `rate-limit-redis`) when deploying multiple backend instances.
 */
export function createLoginRateLimiter(
  options?: LoginRateLimiterOptions,
): RateLimitRequestHandler {
  const windowMs = options?.windowMs ?? env.AUTH_RATE_LIMIT_WINDOW_MS;
  const max = options?.max ?? env.AUTH_RATE_LIMIT_MAX;

  if (env.NODE_ENV === "production" && !options?.store) {
    logger.warn(
      "Login rate limiter is using the default in-memory store. For multi-instance production deployments, configure a shared store (e.g. Redis).",
    );
  }

  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    store: options?.store,
    handler: (req, res, _next, rateLimitOptions) => {
      const resetTime = (
        req as typeof req & { rateLimit?: { resetTime?: Date } }
      ).rateLimit?.resetTime;
      const retryAfterSeconds = resetTime
        ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
        : Math.max(1, Math.ceil(rateLimitOptions.windowMs / 1000));

      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        success: false,
        message: "Too many login attempts. Please try again later.",
        retryAfterSeconds,
      });
    },
  });
}

export const loginRateLimiter = createLoginRateLimiter();
