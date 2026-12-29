import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import { aiRouter } from "./routes/ai.routes.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { contactRouter } from "./routes/contact.routes.js";
import { contentRouter } from "./routes/content.routes.js";
import { crmRouter } from "./routes/crm.routes.js";
import { healthDbRouter } from "./routes/health-db.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { mediaRouter } from "./routes/media.routes.js";
import {
  generalApiRateLimiter,
  type LoginRateLimiterOptions,
} from "./middlewares/rateLimiter.middleware.js";

export function createApp(options?: {
  authRateLimiterOptions?: LoginRateLimiterOptions;
}) {
  const app = express();

  app.set("trust proxy", env.TRUST_PROXY_VALUE);

  // Guard ESM/CJS interop typing differences between helmet@8 + TypeScript 5.9 NodeNext on Vercel
  const helmetFactory = (
    typeof helmet === "function"
      ? helmet
      : (helmet as unknown as { default: () => express.RequestHandler }).default
  ) as () => express.RequestHandler;
  app.use(helmetFactory());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser requests with no Origin header (e.g., curl, server-to-server)
        if (!origin) {
          callback(null, true);
          return;
        }

        if (env.ALLOWED_ORIGINS.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(null, false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    }),
  );
  app.use(express.json({ limit: "16kb" }));
  app.use(cookieParser());

  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  }

  app.get("/", (_req, res) => {
    const uptimeSeconds = process.uptime().toFixed(1);
    const timestamp = new Date().toISOString();

    res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Backend Status</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background: #0b0f14;
        color: #f3f4f6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .card {
        width: 100%;
        max-width: 480px;
        padding: 36px 32px;
        border-radius: 16px;
        background: #121821;
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(34, 197, 94, 0.12);
        border: 1px solid rgba(34, 197, 94, 0.28);
        color: #4ade80;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        margin-bottom: 20px;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #22c55e;
        box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.2);
      }
      h1 {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.02em;
        line-height: 1.2;
        margin-bottom: 10px;
      }
      p {
        color: #9ca3af;
        font-size: 15px;
        line-height: 1.6;
        margin-bottom: 24px;
      }
      .meta {
        display: grid;
        gap: 10px;
        padding: 16px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 13px;
        margin-bottom: 24px;
      }
      .row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }
      .label { color: #6b7280; }
      .value {
        color: #e5e7eb;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 12px 18px;
        border-radius: 10px;
        background: #ff5100;
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      .btn:hover { opacity: 0.92; transform: translateY(-1px); }
    </style>
  </head>
  <body>
    <main class="card">
      <div class="badge"><span class="dot"></span>Online</div>
      <h1>Your backend is running</h1>
      <p>The Express + TypeScript API server is up and ready to handle requests.</p>
      <div class="meta">
        <div class="row"><span class="label">Environment</span><span class="value">${env.NODE_ENV}</span></div>
        <div class="row"><span class="label">Port</span><span class="value">${env.PORT}</span></div>
        <div class="row"><span class="label">Uptime</span><span class="value">${uptimeSeconds}s</span></div>
        <div class="row"><span class="label">Timestamp</span><span class="value">${timestamp}</span></div>
      </div>
      <a class="btn" href="/api/health">View /api/health JSON</a>
    </main>
  </body>
</html>`);
  });

  app.get("/favicon.ico", (_req, res) => {
    res.status(204).end();
  });

  app.use("/api", generalApiRateLimiter);
  app.use("/api/health/db", healthDbRouter);
  app.use("/api/health", healthRouter);
  app.use("/api/crm", crmRouter);
  app.use("/api/contact", contactRouter);
  app.use("/api/media", mediaRouter);
  app.use("/api/content", contentRouter);
  app.use("/api/ai", aiRouter);
  app.use(
    "/api/auth",
    createAuthRouter({ rateLimiterOptions: options?.authRateLimiterOptions }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export { app };
export default app;
