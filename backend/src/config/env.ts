import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const durationRegex = /^\d+(s|m|h|d)$/;

const optionalBooleanString = z
  .enum(["true", "false"])
  .transform((val) => val === "true")
  .optional();

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]),
    PORT: z.coerce.number().int().positive(),
    FRONTEND_URL: z
      .string({ required_error: "FRONTEND_URL is required in backend/.env" })
      .trim()
      .min(1, "FRONTEND_URL is required in backend/.env")
      .url("FRONTEND_URL must be a valid URL"),
    CLIENT_ORIGIN: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
    DATABASE_URL: z
      .string({ required_error: "DATABASE_URL is required in backend/.env" })
      .trim()
      .min(1, "DATABASE_URL is required in backend/.env"),
    REDIS_URL: z.string().optional(),
    JWT_ACCESS_SECRET: z
      .string({
        required_error: "JWT_ACCESS_SECRET is required in backend/.env",
      })
      .trim()
      .min(32, "JWT_ACCESS_SECRET must be at least 32 characters long"),
    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .trim()
      .regex(
        durationRegex,
        "JWT_ACCESS_EXPIRES_IN must be a duration such as 15m, 1h, 300s, or 1d",
      )
      .default("15m"),
    COOKIE_NAME: z
      .string()
      .trim()
      .min(1, "COOKIE_NAME must not be empty")
      .regex(/^[a-zA-Z0-9_-]+$/, "COOKIE_NAME contains invalid characters")
      .default("access_token"),
    CSRF_COOKIE_NAME: z
      .string()
      .trim()
      .min(1, "CSRF_COOKIE_NAME must not be empty")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "CSRF_COOKIE_NAME contains invalid characters",
      )
      .default("csrf_token"),
    COOKIE_SECURE: optionalBooleanString,
    COOKIE_SAME_SITE: z.enum(["strict", "lax", "none"]).default("lax"),
    COOKIE_PATH: z.string().trim().min(1).default("/"),
    TRUST_PROXY: z.string().trim().default("false"),
    AUTH_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
    GENERAL_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    GENERAL_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
    CONTENT_WRITE_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    CONTENT_WRITE_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),
    BULK_IMPORT_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    BULK_IMPORT_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
    IMAGEKIT_UPLOAD_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    IMAGEKIT_UPLOAD_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
    DELETE_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    DELETE_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
    SEARCH_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(60 * 1000),
    SEARCH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),
    IMAGEKIT_PUBLIC_KEY: z.string().trim().optional(),
    IMAGEKIT_PRIVATE_KEY: z.string().trim().optional(),
    IMAGEKIT_URL_ENDPOINT: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || val.startsWith("https://") || val.startsWith("http://"),
        "IMAGEKIT_URL_ENDPOINT must be a valid http(s) URL",
      ),
    // Optional AI / RAG configuration (server boots cleanly even when unconfigured)
    GEMINI_API_KEY: z.string().trim().optional(),
    OPENAI_API_KEY: z.string().trim().optional(),
    ANTHROPIC_API_KEY: z.string().trim().optional(),
    AI_EMBEDDING_DIMENSIONS: z.coerce
      .number()
      .int()
      .positive()
      .refine(
        (val) => val === 768 || val === 1536 || val === 3072,
        "AI_EMBEDDING_DIMENSIONS must be 768, 1536, or 3072",
      )
      .default(768),
    AI_CHAT_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(5 * 60 * 1000),
    AI_CHAT_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(15),
    AI_MAX_UPLOAD_BYTES: z.coerce
      .number()
      .int()
      .positive()
      .default(10 * 1024 * 1024),
    AI_DAILY_TOKEN_LIMIT: z.coerce
      .number()
      .int()
      .positive()
      .default(250_000),
  })
  .superRefine((data, ctx) => {
    const resolvedCookieSecure =
      data.COOKIE_SECURE ?? data.NODE_ENV === "production";

    if (data.COOKIE_SAME_SITE === "none" && !resolvedCookieSecure) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["COOKIE_SECURE"],
        message: "COOKIE_SECURE must be true when COOKIE_SAME_SITE is 'none'",
      });
    }

    const originSource = data.CLIENT_ORIGIN ?? data.FRONTEND_URL;
    const origins = originSource
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (origins.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["CLIENT_ORIGIN"],
        message: "At least one allowed origin must be configured",
      });
    }

    for (const origin of origins) {
      if (origin === "*") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["CLIENT_ORIGIN"],
          message:
            "Wildcard '*' origin is forbidden when credentials are enabled",
        });
        continue;
      }

      try {
        const parsed = new URL(origin);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["CLIENT_ORIGIN"],
            message: `Origin '${origin}' must use http or https protocol`,
          });
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["CLIENT_ORIGIN"],
          message: `Origin '${origin}' is not a valid URL`,
        });
      }
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues.map(
    (issue) => `  - ${issue.path.join(".")}: ${issue.message}`,
  );
  console.error("Invalid environment configuration:\n" + issues.join("\n"));
  process.exit(1);
}

const rawEnv = parsedEnv.data;

const allowedOrigins = (rawEnv.CLIENT_ORIGIN ?? rawEnv.FRONTEND_URL)
  .split(",")
  .map((origin) => new URL(origin.trim()).origin);

export function parseTrustProxyValue(
  value: string,
): boolean | number | string {
  const normalized = value.trim().toLowerCase();
  if (normalized === "false" || normalized === "0" || normalized === "") {
    return false;
  }
  if (normalized === "true") {
    return true;
  }
  if (/^\d+$/.test(normalized)) {
    return Number(normalized);
  }
  return value.trim();
}

export const env = {
  ...rawEnv,
  COOKIE_SECURE: rawEnv.COOKIE_SECURE ?? rawEnv.NODE_ENV === "production",
  ALLOWED_ORIGINS: Array.from(new Set(allowedOrigins)),
  TRUST_PROXY_VALUE: parseTrustProxyValue(rawEnv.TRUST_PROXY),
};

export type Env = typeof env;
