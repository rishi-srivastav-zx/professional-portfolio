import crypto from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { validateEmbeddingVector } from "../providers/gemini-embedding.provider.js";
import type {
  ChunkMetadata,
  SimilaritySearchOptions,
  SimilaritySearchResult,
  StoredChunkInput,
} from "../types.js";

function toPgVectorLiteral(vector: number[], expectedDims: number): string {
  const validated = validateEmbeddingVector(vector, expectedDims);
  return `[${validated.join(",")}]`;
}

export interface VectorStoreAdapter {
  replaceDocumentChunks(
    documentId: string,
    chunks: StoredChunkInput[],
    options?: {
      status?: "INDEXED";
      pages?: number;
      tokens?: number;
    },
  ): Promise<{ insertedCount: number }>;
  replaceKnowledgeSourceChunks(
    knowledgeSourceId: string,
    chunks: StoredChunkInput[],
  ): Promise<{ insertedCount: number }>;
  deleteDocumentChunks(documentId: string): Promise<number>;
  similaritySearch(options: SimilaritySearchOptions): Promise<SimilaritySearchResult[]>;
}

/**
 * PostgreSQL pgvector storage adapter for `ai_knowledge_chunks`.
 * Uses strictly parameterized raw SQL for vector(768) writes and HNSW cosine queries.
 */
export class PgVectorStore implements VectorStoreAdapter {
  private readonly prisma: PrismaClient;
  private readonly expectedDimensions: number;

  constructor(options?: { prisma?: PrismaClient; dimensions?: number }) {
    this.prisma = options?.prisma ?? defaultPrisma;
    this.expectedDimensions = options?.dimensions ?? env.AI_EMBEDDING_DIMENSIONS;
  }

  private async insertChunksInTx(
    tx: Prisma.TransactionClient,
    chunks: StoredChunkInput[],
  ): Promise<number> {
    if (chunks.length === 0) {
      return 0;
    }

    const seenKeys = new Set<string>();
    const valuesSql: Prisma.Sql[] = [];

    for (const chunk of chunks) {
      const parentKey = `${chunk.documentId ?? ""}:${chunk.knowledgeSourceId ?? ""}:${chunk.chunkIndex}`;
      if (seenKeys.has(parentKey)) {
        continue;
      }
      seenKeys.add(parentKey);

      const hasDoc = Boolean(chunk.documentId);
      const hasSource = Boolean(chunk.knowledgeSourceId);
      if (hasDoc === hasSource) {
        throw new AppError(
          "Each chunk must reference exactly one parent (either documentId or knowledgeSourceId).",
          400,
        );
      }

      const expectedDims = chunk.embeddingDimensions ?? this.expectedDimensions;
      if (expectedDims !== this.expectedDimensions) {
        throw new AppError(
          `Chunk embedding dimensions (${expectedDims}) do not match configured column dimensions (${this.expectedDimensions}).`,
          400,
        );
      }

      const vectorLiteral = toPgVectorLiteral(chunk.embedding, expectedDims);
      const id = crypto.randomUUID();
      const metadataJson = JSON.stringify(chunk.metadata ?? {});

      valuesSql.push(Prisma.sql`(
        ${id},
        ${chunk.knowledgeSourceId ?? null},
        ${chunk.documentId ?? null},
        ${chunk.chunkIndex},
        ${chunk.content},
        ${chunk.tokenCount},
        ${metadataJson}::jsonb,
        ${chunk.sourceTitle},
        ${chunk.sourceCategory},
        ${chunk.sourceUrl ?? null},
        ${chunk.embeddingModel},
        ${expectedDims},
        ${vectorLiteral}::vector,
        ${chunk.isActive ?? true}
      )`);
    }

    if (valuesSql.length === 0) {
      return 0;
    }

    // Batch in groups of 50 to stay well within PostgreSQL parameter limits
    const BATCH_SIZE = 50;
    let totalInserted = 0;

    for (let i = 0; i < valuesSql.length; i += BATCH_SIZE) {
      const slice = valuesSql.slice(i, i + BATCH_SIZE);
      const inserted = await tx.$executeRaw(Prisma.sql`
        INSERT INTO "ai_knowledge_chunks" (
          "id",
          "knowledge_source_id",
          "document_id",
          "chunk_index",
          "content",
          "token_count",
          "metadata",
          "source_title",
          "source_category",
          "source_url",
          "embedding_model",
          "embedding_dimensions",
          "embedding",
          "is_active"
        )
        VALUES ${Prisma.join(slice)}
      `);
      totalInserted += Number(inserted);
    }

    return totalInserted;
  }

  /**
   * Atomically replaces all chunks for a document inside a single transaction.
   * External Gemini embedding calls MUST complete before calling this method.
   */
  public async replaceDocumentChunks(
    documentId: string,
    chunks: StoredChunkInput[],
    options?: {
      status?: "INDEXED";
      pages?: number;
      tokens?: number;
    },
  ): Promise<{ insertedCount: number }> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        DELETE FROM "ai_knowledge_chunks"
        WHERE "document_id" = ${documentId}
      `;

      const insertedCount = await this.insertChunksInTx(
        tx,
        chunks.map((chunk) => ({
          ...chunk,
          documentId,
          knowledgeSourceId: null,
        })),
      );

      if (options) {
        const totalTokens =
          options.tokens ?? chunks.reduce((sum, c) => sum + c.tokenCount, 0);
        await tx.aiDocument.update({
          where: { id: documentId },
          data: {
            ...(options.status ? { status: options.status } : {}),
            ...(options.pages !== undefined ? { pages: options.pages } : {}),
            chunksCount: insertedCount,
            tokens: totalTokens,
            errorMessage: null,
          },
        });
      }

      return { insertedCount };
    });
  }

  public async replaceKnowledgeSourceChunks(
    knowledgeSourceId: string,
    chunks: StoredChunkInput[],
  ): Promise<{ insertedCount: number }> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        DELETE FROM "ai_knowledge_chunks"
        WHERE "knowledge_source_id" = ${knowledgeSourceId}
      `;

      const insertedCount = await this.insertChunksInTx(
        tx,
        chunks.map((chunk) => ({
          ...chunk,
          knowledgeSourceId,
          documentId: null,
        })),
      );

      const totalTokens = chunks.reduce((sum, c) => sum + c.tokenCount, 0);
      await tx.knowledgeSource.update({
        where: { id: knowledgeSourceId },
        data: {
          chunksCount: insertedCount,
          estimatedTokens: totalTokens,
          embeddingModel: chunks[0]?.embeddingModel ?? null,
          indexStatus: "INDEXED",
          lastIndexedAt: new Date(),
          errorMessage: null,
        },
      });

      return { insertedCount };
    });
  }

  public async deleteDocumentChunks(documentId: string): Promise<number> {
    const deleted = await this.prisma.$executeRaw`
      DELETE FROM "ai_knowledge_chunks"
      WHERE "document_id" = ${documentId}
    `;
    return Number(deleted);
  }

  /**
   * Cosine similarity search backed by the HNSW index (`vector_cosine_ops`).
   * Uses `ORDER BY embedding <=> $1::vector ASC` so PostgreSQL can pick the HNSW index.
   */
  public async similaritySearch(
    options: SimilaritySearchOptions,
  ): Promise<SimilaritySearchResult[]> {
    const dims = options.embeddingDimensions ?? this.expectedDimensions;
    const vectorLiteral = toPgVectorLiteral(options.queryEmbedding, dims);
    const limit = Math.max(1, Math.min(50, Math.floor(options.topK)));
    const activeOnly = options.activeOnly ?? true;
    const minScore = options.minScore ?? -1;

    const conditions: Prisma.Sql[] = [
      Prisma.sql`"embedding" IS NOT NULL`,
      Prisma.sql`"embedding_dimensions" = ${dims}`,
    ];

    if (activeOnly) {
      conditions.push(Prisma.sql`"is_active" = true`);
    }
    if (options.embeddingModel) {
      conditions.push(Prisma.sql`"embedding_model" = ${options.embeddingModel}`);
    }
    if (options.sourceCategory) {
      conditions.push(Prisma.sql`"source_category" = ${options.sourceCategory}`);
    }

    const whereClause = Prisma.join(conditions, " AND ");

    const rows = await this.prisma.$queryRaw<
      Array<{
        id: string;
        knowledge_source_id: string | null;
        document_id: string | null;
        chunk_index: number;
        content: string;
        token_count: number;
        metadata: ChunkMetadata | null;
        source_title: string;
        source_category: string;
        source_url: string | null;
        score: number;
      }>
    >(Prisma.sql`
      SELECT
        "id",
        "knowledge_source_id",
        "document_id",
        "chunk_index",
        "content",
        "token_count",
        "metadata",
        "source_title",
        "source_category",
        "source_url",
        (1 - ("embedding" <=> ${vectorLiteral}::vector))::float8 AS "score"
      FROM "ai_knowledge_chunks"
      WHERE ${whereClause}
      ORDER BY "embedding" <=> ${vectorLiteral}::vector ASC
      LIMIT ${limit}
    `);

    return rows
      .filter((row) => row.score >= minScore)
      .map((row) => ({
        id: row.id,
        knowledgeSourceId: row.knowledge_source_id,
        documentId: row.document_id,
        chunkIndex: row.chunk_index,
        content: row.content,
        tokenCount: row.token_count,
        metadata: row.metadata ?? {},
        sourceTitle: row.source_title,
        sourceCategory: row.source_category,
        sourceUrl: row.source_url,
        score: Number(row.score),
      }));
  }
}
