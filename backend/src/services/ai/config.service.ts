import type { AiConfiguration, AiLanguage, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../config/database.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/appError.js";
import { logger } from "../../utils/logger.js";

export interface UpdateAiConfigInput {
  llmProvider?: string;
  llmModel?: string;
  temperature?: number;
  maxTokens?: number;
  embeddingProvider?: string;
  embeddingModel?: string;
  embeddingDimensions?: 768 | 1536 | 3072;
  chunkSize?: number;
  chunkOverlap?: number;
  autoDetectLanguage?: boolean;
  supportedLanguages?: AiLanguage[];
  fallbackLanguage?: AiLanguage;
  topK?: number;
  similarityThreshold?: number;
  hybridSearch?: boolean;
  strictGroundedMode?: boolean;
  showCitations?: boolean;
  personaPreset?: string;
  systemInstructions?: string;
  confirmReindex?: boolean;
}

export interface SafeAiConfigResponse {
  config: AiConfiguration;
  providerStatus: {
    geminiConfigured: boolean;
    openaiConfigured: boolean;
    anthropicConfigured: boolean;
    activeLlmAvailable: boolean;
    activeEmbeddingAvailable: boolean;
  };
  limits: {
    chatRateLimitWindowMs: number;
    chatRateLimitMax: number;
    maxUploadBytes: number;
    columnEmbeddingDimensions: number;
  };
}

function isProviderKeyConfigured(providerName: string): boolean {
  const normalized = providerName.trim().toLowerCase();
  if (normalized.includes("gemini") || normalized.includes("google")) {
    return Boolean(env.GEMINI_API_KEY?.trim());
  }
  if (normalized.includes("openai")) {
    return Boolean(env.OPENAI_API_KEY?.trim());
  }
  if (normalized.includes("anthropic") || normalized.includes("claude")) {
    return Boolean(env.ANTHROPIC_API_KEY?.trim());
  }
  return false;
}

export async function getOrCreateAiConfig(
  prisma: PrismaClient = defaultPrisma,
): Promise<AiConfiguration> {
  const existing = await prisma.aiConfiguration.findUnique({ where: { id: "default" } });
  if (existing) {
    return existing;
  }
  return prisma.aiConfiguration.create({
    data: {
      id: "default",
      embeddingDimensions: env.AI_EMBEDDING_DIMENSIONS,
    },
  });
}

export async function getSafeAiConfiguration(
  prisma: PrismaClient = defaultPrisma,
): Promise<SafeAiConfigResponse> {
  const config = await getOrCreateAiConfig(prisma);

  return {
    config,
    providerStatus: {
      geminiConfigured: Boolean(env.GEMINI_API_KEY?.trim()),
      openaiConfigured: Boolean(env.OPENAI_API_KEY?.trim()),
      anthropicConfigured: Boolean(env.ANTHROPIC_API_KEY?.trim()),
      activeLlmAvailable: isProviderKeyConfigured(config.llmProvider),
      activeEmbeddingAvailable: isProviderKeyConfigured(config.embeddingProvider),
    },
    limits: {
      chatRateLimitWindowMs: env.AI_CHAT_RATE_LIMIT_WINDOW_MS,
      chatRateLimitMax: env.AI_CHAT_RATE_LIMIT_MAX,
      maxUploadBytes: env.AI_MAX_UPLOAD_BYTES,
      columnEmbeddingDimensions: env.AI_EMBEDDING_DIMENSIONS,
    },
  };
}

export async function updateAiConfiguration(
  input: UpdateAiConfigInput,
  options?: { prisma?: PrismaClient; actorId?: string },
): Promise<{
  data: SafeAiConfigResponse;
  markedStaleCount: number;
}> {
  const prisma = options?.prisma ?? defaultPrisma;
  const current = await getOrCreateAiConfig(prisma);

  const nextChunkSize = input.chunkSize ?? current.chunkSize;
  const nextChunkOverlap = input.chunkOverlap ?? current.chunkOverlap;
  if (nextChunkOverlap >= nextChunkSize) {
    throw new AppError("chunkOverlap must be strictly smaller than chunkSize.", 400);
  }

  const nextDimensions = input.embeddingDimensions ?? current.embeddingDimensions;
  const nextEmbeddingModel = input.embeddingModel ?? current.embeddingModel;

  // Prevent silently mismatching pgvector column dimension
  if (nextDimensions !== env.AI_EMBEDDING_DIMENSIONS) {
    throw new AppError(
      `embeddingDimensions (${nextDimensions}) must match the deployed pgvector column dimension (${env.AI_EMBEDDING_DIMENSIONS}). Perform a schema migration before changing dimensions.`,
      400,
    );
  }

  const embeddingModelChanged = nextEmbeddingModel !== current.embeddingModel;
  const embeddingDimChanged = nextDimensions !== current.embeddingDimensions;

  if ((embeddingModelChanged || embeddingDimChanged) && !input.confirmReindex) {
    throw new AppError(
      "Changing embeddingModel or embeddingDimensions invalidates existing vectors. Resubmit with confirmReindex: true to mark all knowledge sources stale for re-indexing.",
      409,
    );
  }

  const { confirmReindex: _confirm, ...dbUpdate } = input;

  const { updated, markedStaleCount } = await prisma.$transaction(async (tx) => {
    const saved = await tx.aiConfiguration.update({
      where: { id: "default" },
      data: dbUpdate,
    });

    let staleCount = 0;
    if (embeddingModelChanged || embeddingDimChanged) {
      const res = await tx.knowledgeSource.updateMany({
        where: { indexStatus: "INDEXED" },
        data: { indexStatus: "STALE" },
      });
      staleCount = res.count;
    }

    return { updated: saved, markedStaleCount: staleCount };
  });

  logger.info(
    `AI configuration updated by admin=${options?.actorId ?? "unknown"} ` +
      `[llm=${updated.llmProvider}/${updated.llmModel}, ` +
      `embed=${updated.embeddingProvider}/${updated.embeddingModel}@${updated.embeddingDimensions}, ` +
      `topK=${updated.topK}, threshold=${updated.similarityThreshold}, staleMarked=${markedStaleCount}]`,
  );

  return {
    data: {
      config: updated,
      providerStatus: {
        geminiConfigured: Boolean(env.GEMINI_API_KEY?.trim()),
        openaiConfigured: Boolean(env.OPENAI_API_KEY?.trim()),
        anthropicConfigured: Boolean(env.ANTHROPIC_API_KEY?.trim()),
        activeLlmAvailable: isProviderKeyConfigured(updated.llmProvider),
        activeEmbeddingAvailable: isProviderKeyConfigured(updated.embeddingProvider),
      },
      limits: {
        chatRateLimitWindowMs: env.AI_CHAT_RATE_LIMIT_WINDOW_MS,
        chatRateLimitMax: env.AI_CHAT_RATE_LIMIT_MAX,
        maxUploadBytes: env.AI_MAX_UPLOAD_BYTES,
        columnEmbeddingDimensions: env.AI_EMBEDDING_DIMENSIONS,
      },
    },
    markedStaleCount,
  };
}
