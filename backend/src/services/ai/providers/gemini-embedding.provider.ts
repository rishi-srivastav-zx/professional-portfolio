import { GoogleGenAI } from "@google/genai";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { logger } from "../../../utils/logger.js";
import type { EmbedOptions, EmbeddingProvider } from "../types.js";

export const DEFAULT_GEMINI_EMBEDDING_MODEL = "gemini-embedding-001";
export const DEFAULT_BATCH_SIZE = 16;
export const DEFAULT_MAX_RETRIES = 3;
export const DEFAULT_TIMEOUT_MS = 25_000;

/**
 * L2-normalizes a vector so cosine similarity and inner product are equivalent.
 * Mandatory for gemini-embedding-001 when outputDimensionality < 3072.
 */
export function l2NormalizeVector(vector: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i += 1) {
    const val = vector[i];
    if (typeof val !== "number" || !Number.isFinite(val)) {
      throw new AppError("Embedding response contains non-finite numeric values.", 502);
    }
    sumSq += val * val;
  }

  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) {
    throw new AppError("Embedding response returned a zero-norm vector.", 502);
  }

  return vector.map((val) => val / norm);
}

export function validateEmbeddingVector(
  vector: unknown,
  expectedDimensions: number,
): number[] {
  if (!Array.isArray(vector)) {
    throw new AppError("Embedding provider returned an invalid vector payload.", 502);
  }

  if (vector.length !== expectedDimensions) {
    throw new AppError(
      `Embedding dimension mismatch: expected ${expectedDimensions}, received ${vector.length}.`,
      502,
    );
  }

  for (let i = 0; i < vector.length; i += 1) {
    if (typeof vector[i] !== "number" || !Number.isFinite(vector[i])) {
      throw new AppError("Embedding vector contains non-finite values.", 502);
    }
  }

  return vector as number[];
}

function isRetryableError(error: unknown): boolean {
  const err = error as { status?: number; code?: number | string; message?: string };
  const status = typeof err?.status === "number" ? err.status : undefined;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }

  const msg = String(err?.message ?? "").toLowerCase();
  return (
    msg.includes("rate limit") ||
    msg.includes("quota") ||
    msg.includes("resource_exhausted") ||
    msg.includes("timeout") ||
    msg.includes("aborted") ||
    msg.includes("econnreset") ||
    msg.includes("unavailable") ||
    msg.includes("503") ||
    msg.includes("429")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GeminiEmbedContentParams {
  model: string;
  contents: string | string[];
  config?: {
    taskType?: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";
    outputDimensionality?: number;
    abortSignal?: AbortSignal;
  };
}

export interface GeminiClientLike {
  models: {
    embedContent(params: GeminiEmbedContentParams): Promise<{
      embeddings?: Array<{ values?: number[] }>;
    }>;
  };
}

export interface GeminiEmbeddingProviderOptions {
  apiKey?: string;
  modelName?: string;
  dimensions?: number;
  batchSize?: number;
  maxRetries?: number;
  timeoutMs?: number;
  retryBaseDelayMs?: number;
  client?: GeminiClientLike;
}

export class GeminiEmbeddingProvider implements EmbeddingProvider {
  public readonly providerName = "Google Gemini";
  public readonly modelName: string;
  public readonly dimensions: number;

  private readonly apiKey: string | undefined;
  private readonly batchSize: number;
  private readonly maxRetries: number;
  private readonly timeoutMs: number;
  private readonly retryBaseDelayMs: number;
  private client: GeminiClientLike | null;

  constructor(options: GeminiEmbeddingProviderOptions = {}) {
    this.apiKey = options.apiKey ?? env.GEMINI_API_KEY;
    this.modelName = options.modelName ?? DEFAULT_GEMINI_EMBEDDING_MODEL;
    this.dimensions = options.dimensions ?? env.AI_EMBEDDING_DIMENSIONS;
    this.batchSize = Math.max(1, Math.min(64, options.batchSize ?? DEFAULT_BATCH_SIZE));
    this.maxRetries = Math.max(0, Math.min(5, options.maxRetries ?? DEFAULT_MAX_RETRIES));
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 1000;
    this.client = options.client ?? null;
  }

  private getClient(): GeminiClientLike {
    if (this.client) {
      return this.client;
    }

    if (!this.apiKey || this.apiKey.trim().length === 0) {
      throw new AppError(
        "Gemini API key is not configured on the server. Set GEMINI_API_KEY in backend/.env.",
        503,
      );
    }

    this.client = new GoogleGenAI({ apiKey: this.apiKey }) as unknown as GeminiClientLike;
    return this.client;
  }

  private normalizeIfNeeded(values: number[]): number[] {
    // Native 3072-dim output from gemini-embedding-001 is already normalized.
    // Reduced MRL dimensions (< 3072) require explicit client-side L2 normalization.
    if (this.dimensions < 3072) {
      return l2NormalizeVector(values);
    }
    return values;
  }

  private async embedBatchWithRetry(
    texts: string[],
    taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
    externalSignal?: AbortSignal,
  ): Promise<number[][]> {
    const client = this.getClient();
    let lastError: unknown;

    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const timeoutController = new AbortController();
      const timeoutHandle = setTimeout(() => timeoutController.abort(), this.timeoutMs);

      const onExternalAbort = () => timeoutController.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          clearTimeout(timeoutHandle);
          throw new AppError("Embedding request cancelled.", 499);
        }
        externalSignal.addEventListener("abort", onExternalAbort, { once: true });
      }

      try {
        const response = await client.models.embedContent({
          model: this.modelName,
          contents: texts.length === 1 ? texts[0] : texts,
          config: {
            taskType,
            outputDimensionality: this.dimensions,
            abortSignal: timeoutController.signal,
          },
        });

        const rawEmbeddings = response?.embeddings;
        if (!Array.isArray(rawEmbeddings) || rawEmbeddings.length !== texts.length) {
          throw new AppError(
            `Embedding count mismatch: sent ${texts.length}, received ${rawEmbeddings?.length ?? 0}.`,
            502,
          );
        }

        return rawEmbeddings.map((item) => {
          const validated = validateEmbeddingVector(item?.values, this.dimensions);
          return this.normalizeIfNeeded(validated);
        });
      } catch (error) {
        lastError = error;

        if (externalSignal?.aborted) {
          throw new AppError("Embedding request cancelled.", 499);
        }

        const canRetry = attempt < this.maxRetries && isRetryableError(error);
        if (!canRetry) {
          break;
        }

        const jitter = Math.floor(Math.random() * 250);
        const delayMs = this.retryBaseDelayMs * Math.pow(2, attempt) + jitter;
        logger.warn(
          `Gemini embedding attempt ${attempt + 1}/${this.maxRetries + 1} failed; retrying in ${delayMs}ms.`,
        );
        await sleep(delayMs);
      } finally {
        clearTimeout(timeoutHandle);
        if (externalSignal) {
          externalSignal.removeEventListener("abort", onExternalAbort);
        }
      }
    }

    if (lastError instanceof AppError) {
      throw lastError;
    }

    const message =
      lastError instanceof Error ? lastError.message : "Unknown embedding provider error";
    throw new AppError(`Embedding generation failed: ${message.slice(0, 180)}`, 502);
  }

  public async embedDocuments(
    texts: string[],
    options: EmbedOptions = {},
  ): Promise<number[][]> {
    if (texts.length === 0) {
      return [];
    }

    const taskType = options.taskType ?? "RETRIEVAL_DOCUMENT";
    const results: number[][] = [];

    for (let i = 0; i < texts.length; i += this.batchSize) {
      const batch = texts.slice(i, i + this.batchSize).map((t) => t.trim());
      if (batch.some((t) => t.length === 0)) {
        throw new AppError("Cannot generate embeddings for empty text chunks.", 400);
      }
      const batchVectors = await this.embedBatchWithRetry(batch, taskType, options.signal);
      results.push(...batchVectors);
    }

    return results;
  }

  public async embedQuery(text: string, options: EmbedOptions = {}): Promise<number[]> {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new AppError("Cannot generate embedding for an empty query.", 400);
    }

    const [vector] = await this.embedBatchWithRetry(
      [trimmed],
      options.taskType ?? "RETRIEVAL_QUERY",
      options.signal,
    );
    return vector;
  }
}
