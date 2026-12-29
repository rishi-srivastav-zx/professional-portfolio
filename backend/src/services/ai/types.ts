import type { AiDocumentType } from "@prisma/client";

export interface ExtractedSection {
  index: number;
  pageNumber?: number;
  heading?: string;
  text: string;
}

export interface DocumentExtractionResult {
  status: "success" | "failed";
  fileType: AiDocumentType;
  text: string;
  pageCount: number;
  sections: ExtractedSection[];
  metadata: Record<string, string | number | boolean | null>;
  error?: string;
}

export interface ChunkMetadata {
  pageNumber?: number;
  heading?: string;
  sectionIndex?: number;
  internalFileName?: string;
  [key: string]: string | number | boolean | null | undefined;
}

export interface DocumentChunkItem {
  chunkIndex: number;
  content: string;
  tokenCount: number;
  metadata: ChunkMetadata;
}

export interface ChunkingOptions {
  /** Target chunk size in estimated tokens (default: 500) */
  chunkSize?: number;
  /** Overlap between consecutive chunks in estimated tokens (default: 80) */
  chunkOverlap?: number;
  baseMetadata?: ChunkMetadata;
}

export interface EmbedOptions {
  taskType?: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";
  signal?: AbortSignal;
}

export interface EmbeddingProvider {
  readonly providerName: string;
  readonly modelName: string;
  readonly dimensions: number;
  embedDocuments(texts: string[], options?: EmbedOptions): Promise<number[][]>;
  embedQuery(text: string, options?: EmbedOptions): Promise<number[]>;
}

export interface StoredChunkInput {
  knowledgeSourceId?: string | null;
  documentId?: string | null;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  metadata: ChunkMetadata;
  sourceTitle: string;
  sourceCategory: string;
  sourceUrl?: string | null;
  embeddingModel: string;
  embeddingDimensions: number;
  embedding: number[];
  isActive?: boolean;
}

export interface SimilaritySearchOptions {
  queryEmbedding: number[];
  topK: number;
  minScore?: number;
  activeOnly?: boolean;
  embeddingModel?: string;
  embeddingDimensions?: number;
  sourceCategory?: string;
}

export interface SimilaritySearchResult {
  id: string;
  knowledgeSourceId: string | null;
  documentId: string | null;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  metadata: ChunkMetadata;
  sourceTitle: string;
  sourceCategory: string;
  sourceUrl: string | null;
  score: number;
}

// ============================================================================
// Step 04C — RAG Chat Engine & Streaming Types
// ============================================================================

export type LlmRole = "user" | "model";

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export type LlmStreamEvent =
  | { type: "delta"; text: string }
  | { type: "usage"; promptTokens: number; completionTokens: number };

export interface LlmGenerateStreamParams {
  systemPrompt: string;
  messages: LlmMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface LlmProvider {
  readonly providerName: string;
  readonly modelName: string;
  generateStream(params: LlmGenerateStreamParams): AsyncIterable<LlmStreamEvent>;
}

export interface RetrievalQueryOptions {
  query: string;
  topK: number;
  minScore: number;
  hybridSearch: boolean;
  embeddingModel?: string;
  embeddingDimensions?: number;
  sourceCategory?: string;
  signal?: AbortSignal;
}

export interface RetrievedChunk extends SimilaritySearchResult {
  semanticScore: number;
  keywordScore: number;
  combinedScore: number;
}

export interface ChatCitation {
  index: number;
  sourceId: string;
  sourceType: "DOCUMENT" | "KNOWLEDGE";
  title: string;
  category: string;
  pageNumber?: number;
  heading?: string;
  href?: string | null;
  score: number;
}

export interface BuiltContext {
  contextText: string;
  citations: ChatCitation[];
  usedChunks: RetrievedChunk[];
  estimatedTokens: number;
  hasSufficientContext: boolean;
}
