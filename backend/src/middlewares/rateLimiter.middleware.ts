import {
  rateLimit,
  type RateLimitRequestHandler,
  type Store,
} from "express-rate-limit";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

export interface RateLimiterPolicyOptions {
  windowMs?: number;
  max?: number;
  store?: Store;
  message?: string;
}

export type LoginRateLimiterOptions = RateLimiterPolicyOptions;

function createPolicyLimiter(
  policyName: string,
  defaults: { windowMs: number; max: number; message: string },
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  const windowMs = options?.windowMs ?? defaults.windowMs;
  const max = options?.max ?? defaults.max;
  const message = options?.message ?? defaults.message;

  if (env.NODE_ENV === "production" && !options?.store && policyName === "auth") {
    logger.warn(
      "Rate limiters are using the default in-memory store. For multi-instance production deployments, configure a shared Redis store.",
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
        message,
        policy: policyName,
        retryAfterSeconds,
      });
    },
  });
}

/** 1. Authentication brute-force protection */
export function createLoginRateLimiter(
  options?: LoginRateLimiterOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "auth",
    {
      windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
      max: env.AUTH_RATE_LIMIT_MAX,
      message: "Too many login attempts. Please try again later.",
    },
    options,
  );
}

/** 2. Content creation & editing */
export function createContentWriteRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "content-write",
    {
      windowMs: env.CONTENT_WRITE_RATE_LIMIT_WINDOW_MS,
      max: env.CONTENT_WRITE_RATE_LIMIT_MAX,
      message: "Too many content update requests. Please slow down.",
    },
    options,
  );
}

/** 3. Bulk CSV/XLSX upload & import */
export function createBulkImportRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "bulk-import",
    {
      windowMs: env.BULK_IMPORT_RATE_LIMIT_WINDOW_MS,
      max: env.BULK_IMPORT_RATE_LIMIT_MAX,
      message: "Too many bulk import requests. Please wait before uploading again.",
    },
    options,
  );
}

/** 4. ImageKit upload operations */
export function createImageKitUploadRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "imagekit-upload",
    {
      windowMs: env.IMAGEKIT_UPLOAD_RATE_LIMIT_WINDOW_MS,
      max: env.IMAGEKIT_UPLOAD_RATE_LIMIT_MAX,
      message: "Too many image upload requests. Please try again shortly.",
    },
    options,
  );
}

/** 5. Delete operations */
export function createDeleteRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "delete",
    {
      windowMs: env.DELETE_RATE_LIMIT_WINDOW_MS,
      max: env.DELETE_RATE_LIMIT_MAX,
      message: "Too many delete requests. Please wait before trying again.",
    },
    options,
  );
}

/** 6. General API requests */
export function createGeneralApiRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "general-api",
    {
      windowMs: env.GENERAL_RATE_LIMIT_WINDOW_MS,
      max: env.GENERAL_RATE_LIMIT_MAX,
      message: "Too many API requests. Please try again later.",
    },
    options,
  );
}

/** 7. Expensive search & filtering operations */
export function createSearchRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "search",
    {
      windowMs: env.SEARCH_RATE_LIMIT_WINDOW_MS,
      max: env.SEARCH_RATE_LIMIT_MAX,
      message: "Too many search requests. Please wait a moment.",
    },
    options,
  );
}

/** 8. Public AI RAG chat rate limiter (abuse & LLM cost protection) */
export function createAiChatRateLimiter(
  options?: RateLimiterPolicyOptions,
): RateLimitRequestHandler {
  return createPolicyLimiter(
    "ai-chat",
    {
      windowMs: env.AI_CHAT_RATE_LIMIT_WINDOW_MS,
      max: env.AI_CHAT_RATE_LIMIT_MAX,
      message: "Too many AI chat requests. Please wait a moment and try again.",
    },
    options,
  );
}

export const loginRateLimiter = createLoginRateLimiter();
export const contentWriteRateLimiter = createContentWriteRateLimiter();
export const bulkImportRateLimiter = createBulkImportRateLimiter();
export const imagekitUploadRateLimiter = createImageKitUploadRateLimiter();
export const deleteRateLimiter = createDeleteRateLimiter();
export const generalApiRateLimiter = createGeneralApiRateLimiter();
export const searchRateLimiter = createSearchRateLimiter();
export const aiChatRateLimiter = createAiChatRateLimiter();
