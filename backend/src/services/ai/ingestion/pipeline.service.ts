import type {
  AiDocument,
  AiDocumentStatus,
  IngestionJob,
  IngestionStage,
  PrismaClient,
} from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { validateDocumentUpload } from "../../../utils/documentValidation.js";
import { logger, sanitizeErrorMessage } from "../../../utils/logger.js";
import {
  DEFAULT_GEMINI_EMBEDDING_MODEL,
  GeminiEmbeddingProvider,
} from "../providers/gemini-embedding.provider.js";
import type {
  DocumentExtractionResult,
  EmbeddingProvider,
  ExtractedSection,
  StoredChunkInput,
} from "../types.js";
import { PgVectorStore, type VectorStoreAdapter } from "../vector/pgvector.store.js";
import { chunkDocumentSections } from "./chunker.js";
import { extractDocumentText } from "./extractors.js";

const STALE_JOB_THRESHOLD_MS = 10 * 60 * 1000;

// In-process concurrency guard to prevent duplicate simultaneous ingestion of the same document
const activeDocumentLocks = new Set<string>();

export interface IngestionPipelineDeps {
  prisma?: PrismaClient;
  embeddingProvider?: EmbeddingProvider;
  vectorStore?: VectorStoreAdapter;
  extractFn?: typeof extractDocumentText;
}

export interface DocumentUploadInput {
  buffer: Buffer;
  originalName: string;
  declaredMimeType?: string;
  category?: string;
  forceReprocess?: boolean;
}

export interface DocumentIngestionResponse {
  document: AiDocument;
  job: IngestionJob;
  chunksCreated: number;
  duplicate?: boolean;
}

function buildSafeError(error: unknown): string {
  const safe = sanitizeErrorMessage(error);
  return safe.slice(0, 400);
}

export async function getActiveChunkingConfig(prisma: PrismaClient): Promise<{
  chunkSize: number;
  chunkOverlap: number;
  embeddingModel: string;
  embeddingDimensions: number;
}> {
  try {
    const cfg = await prisma.aiConfiguration.findUnique({ where: { id: "default" } });
    if (cfg) {
      return {
        chunkSize: cfg.chunkSize,
        chunkOverlap: cfg.chunkOverlap,
        embeddingModel: cfg.embeddingModel || DEFAULT_GEMINI_EMBEDDING_MODEL,
        embeddingDimensions: cfg.embeddingDimensions || env.AI_EMBEDDING_DIMENSIONS,
      };
    }
  } catch {
    // Fall back to safe defaults if config row is unavailable
  }
  return {
    chunkSize: 500,
    chunkOverlap: 80,
    embeddingModel: DEFAULT_GEMINI_EMBEDDING_MODEL,
    embeddingDimensions: env.AI_EMBEDDING_DIMENSIONS,
  };
}

/**
 * Marks jobs stuck in RUNNING state across a server crash/restart as FAILED
 * so admins can safely retry them.
 */
export async function recoverStaleIngestionJobs(
  prisma: PrismaClient = defaultPrisma,
): Promise<number> {
  const cutoff = new Date(Date.now() - STALE_JOB_THRESHOLD_MS);
  const staleJobs = await prisma.ingestionJob.findMany({
    where: {
      status: "RUNNING",
      OR: [{ startedAt: { lt: cutoff } }, { updatedAt: { lt: cutoff } }],
    },
    select: { id: true, documentId: true, knowledgeSourceId: true },
  });

  if (staleJobs.length === 0) {
    return 0;
  }

  for (const job of staleJobs) {
    await prisma.$transaction(async (tx) => {
      await tx.ingestionJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          errorSummary: "Interrupted by server restart — ready for retry.",
        },
      });
      if (job.documentId) {
        await tx.aiDocument.updateMany({
          where: { id: job.documentId, status: "PROCESSING" },
          data: {
            status: "FAILED",
            errorMessage: "Processing interrupted by server restart. Please retry.",
          },
        });
      }
      if (job.knowledgeSourceId) {
        await tx.knowledgeSource.updateMany({
          where: { id: job.knowledgeSourceId, indexStatus: "PROCESSING" },
          data: {
            indexStatus: "ERROR",
            errorMessage: "Indexing interrupted by server restart. Please re-index.",
          },
        });
      }
    });
  }

  logger.warn(`Recovered ${staleJobs.length} stale RUNNING ingestion job(s).`);
  return staleJobs.length;
}

export class DocumentIngestionService {
  private readonly prisma: PrismaClient;
  private readonly embeddingProvider: EmbeddingProvider;
  private readonly vectorStore: VectorStoreAdapter;
  private readonly extractFn: typeof extractDocumentText;

  constructor(deps: IngestionPipelineDeps = {}) {
    this.prisma = deps.prisma ?? defaultPrisma;
    this.embeddingProvider = deps.embeddingProvider ?? new GeminiEmbeddingProvider();
    this.vectorStore =
      deps.vectorStore ??
      new PgVectorStore({ prisma: this.prisma, dimensions: this.embeddingProvider.dimensions });
    this.extractFn = deps.extractFn ?? extractDocumentText;
  }

  private async runIngestionStages(params: {
    document: AiDocument;
    job: IngestionJob;
    extraction?: DocumentExtractionResult;
    sectionsOverride?: ExtractedSection[];
    internalFileName?: string;
  }): Promise<{ document: AiDocument; job: IngestionJob; chunksCreated: number }> {
    const { document, job } = params;
    const startedAt = Date.now();
    let currentStage: IngestionStage = "INGEST";
    const logs: string[] = [job.log].filter(Boolean);

    const logStep = async (stage: IngestionStage, message: string) => {
      currentStage = stage;
      logs.push(`[${new Date().toISOString()}] [${stage}] ${message}`);
      await this.prisma.ingestionJob.update({
        where: { id: job.id },
        data: {
          stage,
          status: "RUNNING",
          log: logs.join("\n"),
        },
      });
    };

    try {
      const cfg = await getActiveChunkingConfig(this.prisma);

      // Stage 1: Resolve extracted text / sections
      let text = document.extractedText;
      let pageCount = document.pages;
      let sections: ExtractedSection[];

      if (params.extraction) {
        if (params.extraction.status === "failed") {
          throw new AppError(
            params.extraction.error || "Document text extraction failed.",
            422,
          );
        }
        text = params.extraction.text;
        pageCount = params.extraction.pageCount;
        sections = params.extraction.sections;

        await this.prisma.aiDocument.update({
          where: { id: document.id },
          data: {
            extractedText: text,
            pages: pageCount,
          },
        });
        await logStep("INGEST", `Extracted ${pageCount} page(s) from ${document.fileType}.`);
      } else if (params.sectionsOverride && params.sectionsOverride.length > 0) {
        sections = params.sectionsOverride;
        await logStep("INGEST", `Loaded ${sections.length} section(s) for reprocessing.`);
      } else {
        if (!text || !text.trim()) {
          throw new AppError(
            "Stored document has no extracted text available for retry. Please re-upload.",
            422,
          );
        }
        sections = [{ index: 0, text }];
        await logStep("INGEST", "Loaded previously extracted text for retry.");
      }

      // Stage 2: Chunk text
      const chunks = chunkDocumentSections(sections, {
        chunkSize: cfg.chunkSize,
        chunkOverlap: cfg.chunkOverlap,
        baseMetadata: {
          fileType: document.fileType,
          fileName: document.fileName,
          ...(params.internalFileName ? { internalFileName: params.internalFileName } : {}),
        },
      });

      if (chunks.length === 0) {
        throw new AppError("Document produced zero usable text chunks after cleaning.", 422);
      }

      await logStep(
        "CHUNK",
        `Generated ${chunks.length} deduplicated chunk(s) (size=${cfg.chunkSize}, overlap=${cfg.chunkOverlap}).`,
      );

      // Stage 3: Generate embeddings OUTSIDE any DB transaction
      const vectors = await this.embeddingProvider.embedDocuments(
        chunks.map((c) => c.content),
        { taskType: "RETRIEVAL_DOCUMENT" },
      );

      if (vectors.length !== chunks.length) {
        throw new AppError(
          `Embedding count mismatch: expected ${chunks.length}, received ${vectors.length}.`,
          502,
        );
      }

      await logStep(
        "EMBED",
        `Generated ${vectors.length} normalized vector(s) (${this.embeddingProvider.modelName}, ${this.embeddingProvider.dimensions} dims).`,
      );

      // Stage 4: Atomic chunk replacement inside a single DB transaction
      const storedInputs: StoredChunkInput[] = chunks.map((chunk, idx) => ({
        documentId: document.id,
        knowledgeSourceId: null,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        tokenCount: chunk.tokenCount,
        metadata: chunk.metadata,
        sourceTitle: document.fileName,
        sourceCategory: document.category,
        sourceUrl: null,
        embeddingModel: this.embeddingProvider.modelName,
        embeddingDimensions: this.embeddingProvider.dimensions,
        embedding: vectors[idx],
        isActive: true,
      }));

      const totalTokens = storedInputs.reduce((sum, item) => sum + item.tokenCount, 0);
      const { insertedCount } = await this.vectorStore.replaceDocumentChunks(
        document.id,
        storedInputs,
        {
          status: "INDEXED",
          pages: pageCount,
          tokens: totalTokens,
        },
      );

      const durationMs = Date.now() - startedAt;
      logs.push(`[${new Date().toISOString()}] [INDEX] Stored ${insertedCount} chunk(s) in pgvector.`);

      const updatedJob = await this.prisma.ingestionJob.update({
        where: { id: job.id },
        data: {
          stage: "INDEX",
          status: "COMPLETED",
          durationMs,
          completedAt: new Date(),
          errorSummary: null,
          log: logs.join("\n"),
        },
      });

      const updatedDoc = await this.prisma.aiDocument.findUniqueOrThrow({
        where: { id: document.id },
      });

      logger.info(
        `Ingested document ${document.id} (${document.fileType}): ${insertedCount} chunks in ${durationMs}ms.`,
      );

      return {
        document: updatedDoc,
        job: updatedJob,
        chunksCreated: insertedCount,
      };
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      const safeMessage = buildSafeError(error);
      logs.push(`[${new Date().toISOString()}] [${currentStage}] FAILED: ${safeMessage}`);

      await this.prisma.aiDocument
        .update({
          where: { id: document.id },
          data: {
            status: "FAILED",
            errorMessage: safeMessage,
          },
        })
        .catch(() => undefined);

      await this.prisma.ingestionJob
        .update({
          where: { id: job.id },
          data: {
            stage: currentStage,
            status: "FAILED",
            durationMs,
            completedAt: new Date(),
            errorSummary: safeMessage,
            log: logs.join("\n"),
          },
        })
        .catch(() => undefined);

      throw error;
    }
  }

  public async ingestUploadedDocument(
    input: DocumentUploadInput,
  ): Promise<DocumentIngestionResponse> {
    const validation = validateDocumentUpload({
      buffer: input.buffer,
      originalName: input.originalName,
      declaredMimeType: input.declaredMimeType,
    });

    if (!validation.valid) {
      throw new AppError(validation.error, 400);
    }

    const category = input.category?.trim() || "Custom";

    // Duplicate detection by SHA-256 checksum
    const existing = await this.prisma.aiDocument.findUnique({
      where: { checksum: validation.checksum },
    });

    if (existing && !input.forceReprocess) {
      throw new AppError(
        `Duplicate document detected. Already uploaded as '${existing.fileName}' (id: ${existing.id}).`,
        409,
      );
    }

    const lockKey = existing?.id ?? validation.checksum;
    if (activeDocumentLocks.has(lockKey)) {
      throw new AppError(
        "This document is already being processed. Please wait for the current job to finish.",
        409,
      );
    }

    activeDocumentLocks.add(lockKey);

    try {
      // Extract before mutating existing indexed document so failed uploads never clobber valid data
      const extraction = await this.extractFn(input.buffer, validation.fileType);
      if (extraction.status === "failed") {
        throw new AppError(
          extraction.error || "Failed to extract readable text from document.",
          422,
        );
      }

      const document = existing
        ? await this.prisma.aiDocument.update({
            where: { id: existing.id },
            data: {
              fileName: validation.sanitizedOriginalName,
              category,
              status: "PROCESSING",
              errorMessage: null,
            },
          })
        : await this.prisma.aiDocument.create({
            data: {
              fileName: validation.sanitizedOriginalName,
              fileType: validation.fileType,
              mimeType: validation.mimeType,
              sizeBytes: validation.sizeBytes,
              category,
              status: "PROCESSING",
              pages: extraction.pageCount,
              checksum: validation.checksum,
              extractedText: extraction.text,
            },
          });

      if (existing) {
        activeDocumentLocks.add(document.id);
      }

      const job = await this.prisma.ingestionJob.create({
        data: {
          sourceTitle: document.fileName,
          sourceType: "DOCUMENT",
          documentId: document.id,
          stage: "INGEST",
          status: "RUNNING",
          triggeredBy: existing ? "RETRY" : "MANUAL",
          idempotencyKey: `${validation.checksum}:${Date.now()}`,
          attempts: 1,
          maxAttempts: 3,
          startedAt: new Date(),
          log: `[${new Date().toISOString()}] [INGEST] Validated ${validation.fileType} (${validation.sizeBytes} bytes, internal=${validation.internalFileName}).`,
        },
      });

      const result = await this.runIngestionStages({
        document,
        job,
        extraction,
        internalFileName: validation.internalFileName,
      });

      return { ...result, duplicate: Boolean(existing) };
    } finally {
      activeDocumentLocks.delete(lockKey);
      if (existing) {
        activeDocumentLocks.delete(existing.id);
      }
    }
  }

  public async retryDocumentJob(jobId: string): Promise<DocumentIngestionResponse> {
    const job = await this.prisma.ingestionJob.findUnique({ where: { id: jobId } });
    if (!job) {
      throw new AppError("Ingestion job not found.", 404);
    }

    if (job.sourceType !== "DOCUMENT" || !job.documentId) {
      throw new AppError("Only document ingestion jobs can be retried by this endpoint.", 400);
    }

    if (job.status === "RUNNING") {
      throw new AppError("Job is already running.", 409);
    }

    if (job.attempts >= job.maxAttempts) {
      throw new AppError(
        `Maximum retry attempts (${job.maxAttempts}) reached for this job.`,
        409,
      );
    }

    if (activeDocumentLocks.has(job.documentId)) {
      throw new AppError("Document is already being processed concurrently.", 409);
    }

    const document = await this.prisma.aiDocument.findUnique({
      where: { id: job.documentId },
    });
    if (!document) {
      throw new AppError("Associated document no longer exists.", 404);
    }

    activeDocumentLocks.add(document.id);
    try {
      const updatedDoc = await this.prisma.aiDocument.update({
        where: { id: document.id },
        data: { status: "PROCESSING", errorMessage: null },
      });

      const updatedJob = await this.prisma.ingestionJob.update({
        where: { id: job.id },
        data: {
          status: "RUNNING",
          triggeredBy: "RETRY",
          attempts: { increment: 1 },
          startedAt: new Date(),
          completedAt: null,
          errorSummary: null,
        },
      });

      return await this.runIngestionStages({
        document: updatedDoc,
        job: updatedJob,
      });
    } finally {
      activeDocumentLocks.delete(document.id);
    }
  }

  public async listDocuments(params: {
    page: number;
    limit: number;
    status?: AiDocumentStatus;
    category?: string;
    search?: string;
  }) {
    const page = Math.max(1, params.page);
    const limit = Math.min(100, Math.max(1, params.limit));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.status) where.status = params.status;
    if (params.category) where.category = params.category;
    if (params.search?.trim()) {
      where.fileName = { contains: params.search.trim(), mode: "insensitive" };
    }

    const [items, total] = await Promise.all([
      this.prisma.aiDocument.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          fileName: true,
          fileType: true,
          mimeType: true,
          sizeBytes: true,
          category: true,
          status: true,
          pages: true,
          chunksCount: true,
          tokens: true,
          checksum: true,
          errorMessage: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.aiDocument.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public async getDocumentDetails(documentId: string) {
    const document = await this.prisma.aiDocument.findUnique({
      where: { id: documentId },
      select: {
        id: true,
        fileName: true,
        fileType: true,
        mimeType: true,
        sizeBytes: true,
        category: true,
        status: true,
        pages: true,
        chunksCount: true,
        tokens: true,
        checksum: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
        chunks: {
          orderBy: { chunkIndex: "asc" },
          select: {
            id: true,
            chunkIndex: true,
            content: true,
            tokenCount: true,
            metadata: true,
            embeddingModel: true,
            embeddingDimensions: true,
            isActive: true,
            createdAt: true,
          },
        },
        jobs: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!document) {
      throw new AppError("Document not found.", 404);
    }

    return document;
  }

  public async getIngestionStatus(documentId: string) {
    const document = await this.prisma.aiDocument.findUnique({
      where: { id: documentId },
      select: {
        id: true,
        fileName: true,
        status: true,
        pages: true,
        chunksCount: true,
        tokens: true,
        errorMessage: true,
        updatedAt: true,
        jobs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!document) {
      throw new AppError("Document not found.", 404);
    }

    return {
      documentId: document.id,
      fileName: document.fileName,
      status: document.status,
      pages: document.pages,
      chunksCount: document.chunksCount,
      tokens: document.tokens,
      errorMessage: document.errorMessage,
      updatedAt: document.updatedAt,
      latestJob: document.jobs[0] ?? null,
    };
  }

  public async deleteDocument(documentId: string): Promise<{ deletedChunks: number }> {
    if (activeDocumentLocks.has(documentId)) {
      throw new AppError(
        "Cannot delete a document while ingestion is actively running.",
        409,
      );
    }

    const existing = await this.prisma.aiDocument.findUnique({
      where: { id: documentId },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError("Document not found.", 404);
    }

    return this.prisma.$transaction(async (tx) => {
      const deletedChunks = await tx.$executeRaw`
        DELETE FROM "ai_knowledge_chunks"
        WHERE "document_id" = ${documentId}
      `;
      await tx.aiDocument.delete({ where: { id: documentId } });
      return { deletedChunks: Number(deletedChunks) };
    });
  }

  public async getIngestionStats() {
    const [
      totalDocuments,
      indexedDocuments,
      failedDocuments,
      processingDocuments,
      totalChunks,
      totalJobs,
      failedJobs,
    ] = await Promise.all([
      this.prisma.aiDocument.count(),
      this.prisma.aiDocument.count({ where: { status: "INDEXED" } }),
      this.prisma.aiDocument.count({ where: { status: "FAILED" } }),
      this.prisma.aiDocument.count({ where: { status: "PROCESSING" } }),
      this.prisma.knowledgeChunk.count(),
      this.prisma.ingestionJob.count(),
      this.prisma.ingestionJob.count({ where: { status: "FAILED" } }),
    ]);

    return {
      documents: {
        total: totalDocuments,
        indexed: indexedDocuments,
        failed: failedDocuments,
        processing: processingDocuments,
      },
      chunks: {
        total: totalChunks,
      },
      jobs: {
        total: totalJobs,
        failed: failedJobs,
      },
    };
  }
}
