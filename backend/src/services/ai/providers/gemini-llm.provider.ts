import { GoogleGenAI } from "@google/genai";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { logger } from "../../../utils/logger.js";
import type {
  LlmGenerateStreamParams,
  LlmProvider,
  LlmStreamEvent,
} from "../types.js";

export const DEFAULT_GEMINI_CHAT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_RETRIES = 2;

function isRetryableLlmError(error: unknown): boolean {
  const err = error as { status?: number; message?: string };
  const status = typeof err?.status === "number" ? err.status : undefined;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = String(err?.message ?? "").toLowerCase();
  return (
    msg.includes("rate limit") ||
    msg.includes("resource_exhausted") ||
    msg.includes("unavailable") ||
    msg.includes("timeout") ||
    msg.includes("503") ||
    msg.includes("429")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GeminiStreamChunkLike {
  text?: string;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };
}

export interface GeminiLlmClientLike {
  models: {
    generateContentStream(params: {
      model: string;
      contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>;
      config?: {
        systemInstruction?: string;
        temperature?: number;
        maxOutputTokens?: number;
        abortSignal?: AbortSignal;
      };
    }): Promise<AsyncIterable<GeminiStreamChunkLike>>;
  };
}

export interface GeminiLlmProviderOptions {
  apiKey?: string;
  modelName?: string;
  timeoutMs?: number;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  client?: GeminiLlmClientLike;
}

export class GeminiLlmProvider implements LlmProvider {
  public readonly providerName = "Google Gemini";
  public readonly modelName: string;

  private readonly apiKey: string | undefined;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly retryBaseDelayMs: number;
  private client: GeminiLlmClientLike | null;

  constructor(options: GeminiLlmProviderOptions = {}) {
    this.apiKey = options.apiKey ?? env.GEMINI_API_KEY;
    this.modelName = options.modelName ?? DEFAULT_GEMINI_CHAT_MODEL;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 800;
    this.client = options.client ?? null;
  }

  private getClient(): GeminiLlmClientLike {
    if (this.client) return this.client;

    if (!this.apiKey || this.apiKey.trim().length === 0) {
      throw new AppError(
        "Gemini API key is not configured on the server. Set GEMINI_API_KEY in backend/.env.",
        503,
      );
    }

    this.client = new GoogleGenAI({ apiKey: this.apiKey }) as unknown as GeminiLlmClientLike;
    return this.client;
  }

  public async *generateStream(
    params: LlmGenerateStreamParams,
  ): AsyncIterable<LlmStreamEvent> {
    const client = this.getClient();
    const contents = params.messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    const timeoutController = new AbortController();
    const timer = setTimeout(() => timeoutController.abort(), this.timeoutMs);

    const onExternalAbort = () => timeoutController.abort();
    if (params.signal) {
      if (params.signal.aborted) {
        clearTimeout(timer);
        return;
      }
      params.signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    let stream: AsyncIterable<GeminiStreamChunkLike> | null = null;
    let lastError: unknown;

    try {
      // Retry only BEFORE the first token is sent to avoid duplicate streamed output
      for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
        try {
          stream = await client.models.generateContentStream({
            model: this.modelName,
            contents,
            config: {
              systemInstruction: params.systemPrompt,
              temperature: params.temperature ?? 0.3,
              maxOutputTokens: params.maxTokens ?? 700,
              abortSignal: timeoutController.signal,
            },
          });
          break;
        } catch (error) {
          lastError = error;
          if (params.signal?.aborted) {
            return;
          }
          if (attempt < this.maxRetries && isRetryableLlmError(error)) {
            const delayMs =
              this.retryBaseDelayMs * Math.pow(2, attempt) + Math.floor(Math.random() * 200);
            logger.warn(
              `Gemini stream open attempt ${attempt + 1}/${this.maxRetries + 1} failed; retrying in ${delayMs}ms.`,
            );
            await sleep(delayMs);
            continue;
          }
          throw error;
        }
      }

      if (!stream) {
        throw lastError ?? new AppError("Failed to open LLM response stream.", 502);
      }

      let promptTokens = 0;
      let completionTokens = 0;

      for await (const chunk of stream) {
        if (params.signal?.aborted) {
          return;
        }
        if (chunk.text) {
          yield { type: "delta", text: chunk.text };
        }
        if (chunk.usageMetadata) {
          promptTokens = chunk.usageMetadata.promptTokenCount ?? promptTokens;
          completionTokens = chunk.usageMetadata.candidatesTokenCount ?? completionTokens;
        }
      }

      if (promptTokens > 0 || completionTokens > 0) {
        yield { type: "usage", promptTokens, completionTokens };
      }
    } catch (error) {
      if (params.signal?.aborted) {
        return;
      }
      if (error instanceof AppError) {
        throw error;
      }
      const msg = error instanceof Error ? error.message : "LLM streaming error";
      throw new AppError(`AI response generation failed: ${msg.slice(0, 180)}`, 502);
    } finally {
      clearTimeout(timer);
      if (params.signal) {
        params.signal.removeEventListener("abort", onExternalAbort);
      }
    }
  }
}
