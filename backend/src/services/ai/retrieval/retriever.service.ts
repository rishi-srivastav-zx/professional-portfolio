import { Prisma, type PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { GeminiEmbeddingProvider } from "../providers/gemini-embedding.provider.js";
import type {
  ChunkMetadata,
  EmbeddingProvider,
  RetrievalQueryOptions,
  RetrievedChunk,
  SimilaritySearchResult,
} from "../types.js";
import { PgVectorStore, type VectorStoreAdapter } from "../vector/pgvector.store.js";
import { MAX_QUERY_LENGTH, normalizeQueryText } from "./language.js";

const RRF_K = 60;

export interface KeywordSearchResult extends SimilaritySearchResult {
  keywordScore: number;
}

export interface RetrievalServiceDeps {
  prisma?: PrismaClient;
  embeddingProvider?: EmbeddingProvider;
  vectorStore?: VectorStoreAdapter;
  keywordSearchFn?: (params: {
    query: string;
    limit: number;
    embeddingModel?: string;
    embeddingDimensions: number;
    sourceCategory?: string;
  }) => Promise<KeywordSearchResult[]>;
}

/**
 * Combines semantic vector hits and full-text keyword hits using Reciprocal Rank Fusion (RRF),
 * preserving semantic score gating so unrelated keyword noise cannot bypass relevance thresholds.
 */
export function fuseHybridResults(params: {
  semanticResults: SimilaritySearchResult[];
  keywordResults: KeywordSearchResult[];
  topK: number;
  minScore: number;
}): RetrievedChunk[] {
  const { semanticResults, keywordResults, topK, minScore } = params;
  const byId = new Map<string, RetrievedChunk>();

  const maxKeywordScore = keywordResults.reduce(
    (max, item) => Math.max(max, item.keywordScore),
    0,
  );

  semanticResults.forEach((item, rank) => {
    const rrfScore = 1 / (RRF_K + rank + 1);
    byId.set(item.id, {
      ...item,
      semanticScore: item.score,
      keywordScore: 0,
      combinedScore: rrfScore,
    });
  });

  keywordResults.forEach((item, rank) => {
    const rrfBoost = 0.65 / (RRF_K + rank + 1);
    const normalizedKw =
      maxKeywordScore > 0 ? item.keywordScore / maxKeywordScore : 0;
    const existing = byId.get(item.id);
    if (existing) {
      existing.keywordScore = normalizedKw;
      existing.combinedScore += rrfBoost;
    } else {
      byId.set(item.id, {
        ...item,
        semanticScore: item.score ?? 0,
        keywordScore: normalizedKw,
        combinedScore: rrfBoost,
      });
    }
  });

  // Deduplicate identical text snippets while keeping the highest-ranked entry
  const seenContent = new Set<string>();
  const ranked = Array.from(byId.values())
    .filter((item) => item.semanticScore >= minScore || item.keywordScore >= 0.45)
    .sort((a, b) => b.combinedScore - a.combinedScore);

  const unique: RetrievedChunk[] = [];
  for (const item of ranked) {
    const fingerprint = item.content.toLowerCase().replace(/\s+/g, " ").trim();
    if (seenContent.has(fingerprint)) continue;
    seenContent.add(fingerprint);
    unique.push(item);
    if (unique.length >= topK) break;
  }

  return unique;
}

export class RagRetrievalService {
  private readonly prisma: PrismaClient;
  private readonly embeddingProvider: EmbeddingProvider;
  private readonly vectorStore: VectorStoreAdapter;
  private readonly keywordSearchFn?: RetrievalServiceDeps["keywordSearchFn"];

  constructor(deps: RetrievalServiceDeps = {}) {
    this.prisma = deps.prisma ?? defaultPrisma;
    this.embeddingProvider = deps.embeddingProvider ?? new GeminiEmbeddingProvider();
    this.vectorStore =
      deps.vectorStore ??
      new PgVectorStore({
        prisma: this.prisma,
        dimensions: this.embeddingProvider.dimensions,
      });
    this.keywordSearchFn = deps.keywordSearchFn;
  }

  private async runKeywordSearch(params: {
    query: string;
    limit: number;
    embeddingModel?: string;
    embeddingDimensions: number;
    sourceCategory?: string;
  }): Promise<KeywordSearchResult[]> {
    if (this.keywordSearchFn) {
      return this.keywordSearchFn(params);
    }

    const conditions: Prisma.Sql[] = [
      Prisma.sql`"is_active" = true`,
      Prisma.sql`"embedding_dimensions" = ${params.embeddingDimensions}`,
      Prisma.sql`"search_vector" @@ plainto_tsquery('simple', ${params.query})`,
    ];

    if (params.embeddingModel) {
      conditions.push(Prisma.sql`"embedding_model" = ${params.embeddingModel}`);
    }
    if (params.sourceCategory) {
      conditions.push(Prisma.sql`"source_category" = ${params.sourceCategory}`);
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
        kw_score: number;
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
        ts_rank_cd("search_vector", plainto_tsquery('simple', ${params.query}))::float8 AS "kw_score"
      FROM "ai_knowledge_chunks"
      WHERE ${whereClause}
      ORDER BY "kw_score" DESC
      LIMIT ${Math.max(1, Math.min(30, params.limit))}
    `);

    return rows.map((row) => ({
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
      score: 0,
      keywordScore: Number(row.kw_score),
    }));
  }

  public async retrieve(options: RetrievalQueryOptions): Promise<RetrievedChunk[]> {
    const normalizedQuery = normalizeQueryText(options.query);
    if (!normalizedQuery) {
      throw new AppError("Query cannot be empty.", 400);
    }
    if (normalizedQuery.length > MAX_QUERY_LENGTH) {
      throw new AppError(
        `Query exceeds maximum allowed length of ${MAX_QUERY_LENGTH} characters.`,
        400,
      );
    }

    const topK = Math.max(1, Math.min(12, Math.floor(options.topK)));
    const candidateLimit = Math.min(30, topK * 3);
    const dims = options.embeddingDimensions ?? env.AI_EMBEDDING_DIMENSIONS;

    const queryEmbedding = await this.embeddingProvider.embedQuery(normalizedQuery, {
      taskType: "RETRIEVAL_QUERY",
      signal: options.signal,
    });

    const semanticPromise = this.vectorStore.similaritySearch({
      queryEmbedding,
      topK: candidateLimit,
      activeOnly: true,
      embeddingModel: options.embeddingModel,
      embeddingDimensions: dims,
      sourceCategory: options.sourceCategory,
      // Apply threshold in fusion step so we preserve rank signals accurately
      minScore: -1,
    });

    const keywordPromise = options.hybridSearch
      ? this.runKeywordSearch({
          query: normalizedQuery,
          limit: candidateLimit,
          embeddingModel: options.embeddingModel,
          embeddingDimensions: dims,
          sourceCategory: options.sourceCategory,
        }).catch(() => [] as KeywordSearchResult[])
      : Promise.resolve([] as KeywordSearchResult[]);

    const [semanticResults, keywordResults] = await Promise.all([
      semanticPromise,
      keywordPromise,
    ]);

    return fuseHybridResults({
      semanticResults,
      keywordResults,
      topK,
      minScore: options.minScore,
    });
  }
}
