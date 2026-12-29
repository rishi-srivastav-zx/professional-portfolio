import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { RagChatService } from "../services/ai/chat/chat.service.js";
import { aiMetrics } from "../services/ai/metrics.js";
import { redactPotentialSecrets } from "../services/ai/retrieval/context-builder.js";
import { AppError } from "../utils/appError.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";
import {
  chatRequestSchema,
  declineLeadPhoneSchema,
  feedbackRequestSchema,
  sessionIdQuerySchema,
  submitLeadPhoneSchema,
  uuidParamSchema,
} from "../validators/ai.validator.js";

const defaultChatService = new RagChatService();
const MAX_CONCURRENT_STREAMS_PER_SESSION = 2;
const activeSessionStreams = new Map<string, number>();

function acquireSessionSlot(sessionId: string): boolean {
  const current = activeSessionStreams.get(sessionId) ?? 0;
  if (current >= MAX_CONCURRENT_STREAMS_PER_SESSION) {
    return false;
  }
  activeSessionStreams.set(sessionId, current + 1);
  return true;
}

function releaseSessionSlot(sessionId: string): void {
  const current = activeSessionStreams.get(sessionId) ?? 0;
  if (current <= 1) {
    activeSessionStreams.delete(sessionId);
  } else {
    activeSessionStreams.set(sessionId, current - 1);
  }
}

function writeSseEvent(res: Response, event: string, data: unknown): void {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export async function getAiHealth(_req: Request, res: Response): Promise<void> {
  const { prisma } = await import("../config/database.js");
  const { outboxWorker } = await import("../services/ai/ingestion/outbox-worker.service.js");
  let databaseOk = false;
  let pgvectorOk = false;
  let pgvectorVersion: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseOk = true;
    const ext = await prisma.$queryRaw<Array<{ installed_version: string | null }>>`
      SELECT installed_version FROM pg_available_extensions WHERE name = 'vector'
    `;
    pgvectorVersion = ext[0]?.installed_version ?? null;
    pgvectorOk = Boolean(pgvectorVersion);
  } catch {
    databaseOk = false;
    pgvectorOk = false;
  }

  const keyConfigured = defaultChatService.isConfigured();
  const statusCode = databaseOk && pgvectorOk ? 200 : 503;

  res.status(statusCode).json({
    success: databaseOk && pgvectorOk,
    status: databaseOk && pgvectorOk ? "ok" : "degraded",
    aiConfigured: keyConfigured,
  });
}

export function getAiAdminMetrics(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: aiMetrics.snapshot(),
  });
}

export function getAiStatus(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    enabled: defaultChatService.isConfigured(),
  });
}

/**
 * Factory allows tests to inject mocked RagChatService without touching the real Gemini API.
 */
export function createStreamChatHandler(chatService: RagChatService = defaultChatService) {
  return async function streamChat(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    // Validate BEFORE sending SSE headers so validation errors return clean HTTP 400 JSON
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }

    if (!chatService.isConfigured()) {
      res.status(503).json({
        success: false,
        message: "AI assistant is temporarily unavailable.",
      });
      return;
    }

    const requestId =
      req.get("x-request-id")?.trim() || crypto.randomUUID();
    res.setHeader("X-Request-Id", requestId);

    const sessionId = parsed.data.sessionId;
    if (!acquireSessionSlot(sessionId)) {
      aiMetrics.recordRateLimited();
      res.status(429).json({
        success: false,
        message: "Too many concurrent responses for this session. Please wait for the current reply to finish.",
      });
      return;
    }

    aiMetrics.recordChatRequest();

    // Set Server-Sent Events headers
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const abortController = new AbortController();
    let doneSent = false;
    let clientClosed = false;

    const heartbeat = setInterval(() => {
      if (!res.writableEnded && !res.destroyed) {
        res.write(": ping\n\n");
      }
    }, 10_000);

    const onClose = () => {
      clientClosed = true;
      abortController.abort();
      clearInterval(heartbeat);
    };

    req.on("close", onClose);
    res.on("close", onClose);

    try {
      await chatService.streamChat({
        message: parsed.data.message,
        sessionId,
        conversationId: parsed.data.conversationId,
        sourceCategory: parsed.data.sourceCategory,
        signal: abortController.signal,
        callbacks: {
          onMeta: (meta) => writeSseEvent(res, "meta", meta),
          onSources: (sources) => writeSseEvent(res, "sources", { sources }),
          onDelta: (text) =>
            writeSseEvent(res, "delta", { text: redactPotentialSecrets(text) }),
          onDone: (summary) => {
            if (doneSent) return;
            doneSent = true;
            aiMetrics.recordChatSuccess({
              latencyMs: summary.latencyMs,
              promptTokens: summary.promptTokens,
              completionTokens: summary.completionTokens,
            });
            writeSseEvent(res, "done", summary);
          },
        },
      });
      if (clientClosed && !doneSent) {
        aiMetrics.recordChatAborted();
      }
    } catch (error) {
      if (!clientClosed && !doneSent) {
        aiMetrics.recordChatFailure();
        const safeMessage =
          error instanceof AppError
            ? error.message
            : "Unable to generate a response right now. Please try again.";
        const code =
          error instanceof AppError && error.statusCode < 500
            ? "INVALID_REQUEST"
            : "STREAM_ERROR";

        if (!(error instanceof AppError) || error.statusCode >= 500) {
          logger.error(
            `SSE chat stream error [reqId=${requestId}]: ${sanitizeErrorMessage(error)}`,
          );
        }

        writeSseEvent(res, "error", { code, message: safeMessage });
      }
    } finally {
      releaseSessionSlot(sessionId);
      clearInterval(heartbeat);
      req.removeListener("close", onClose);
      res.removeListener("close", onClose);
      if (!res.writableEnded) {
        res.end();
      }
    }
  };
}

export const streamChat = createStreamChatHandler();

export async function getConversationHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const { sessionId } = sessionIdQuerySchema.parse(req.query);
    const conversation = await defaultChatService.getConversationHistory(id, sessionId);
    res.status(200).json({ success: true, data: conversation });
  } catch (error) {
    next(error);
  }
}

export async function deleteConversation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const { sessionId } = sessionIdQuerySchema.parse(req.query);
    const result = await defaultChatService.deleteConversation(id, sessionId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function submitMessageFeedback(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const body = feedbackRequestSchema.parse(req.body);
    const result = await defaultChatService.submitMessageFeedback({
      messageId: id,
      sessionId: body.sessionId,
      feedback: body.feedback,
      note: body.note,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function submitConversationLeadPhone(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const body = submitLeadPhoneSchema.parse(req.body);
    const result = await defaultChatService.submitLeadPhone({
      conversationId: id,
      sessionId: body.sessionId,
      countryCode: body.countryCode,
      phone: body.phone,
    });
    res.status(200).json({
      success: true,
      message: "Lovely! 😊 Thanks for sharing. Rishi can now get in touch with you.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function declineConversationLeadPhone(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const body = declineLeadPhoneSchema.parse(req.body);
    const result = await defaultChatService.declineLeadPhone({
      conversationId: id,
      sessionId: body.sessionId,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
