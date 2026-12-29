-- Step 04A: AI / RAG Portfolio Assistant Schema + pgvector 0.8.7
-- Enable pgvector extension (verified available on Aiven PostgreSQL 18.7)
CREATE EXTENSION IF NOT EXISTS vector;

-- CreateEnums
CREATE TYPE "KnowledgeCategory" AS ENUM ('PROJECTS', 'SKILLS', 'SERVICES', 'EXPERIENCE', 'EDUCATION', 'ACHIEVEMENTS', 'CUSTOM');
CREATE TYPE "KnowledgeOrigin" AS ENUM ('CMS_SYNC', 'MANUAL');
CREATE TYPE "KnowledgePublishStatus" AS ENUM ('PUBLISHED', 'DRAFT');
CREATE TYPE "AiIndexStatus" AS ENUM ('INDEXED', 'PENDING', 'STALE', 'PROCESSING', 'ERROR');
CREATE TYPE "AiDocumentType" AS ENUM ('PDF', 'DOCX', 'TXT', 'MD');
CREATE TYPE "AiDocumentStatus" AS ENUM ('UPLOADED', 'PROCESSING', 'INDEXED', 'FAILED');
CREATE TYPE "IngestionStage" AS ENUM ('INGEST', 'CHUNK', 'EMBED', 'INDEX');
CREATE TYPE "IngestionJobStatus" AS ENUM ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED');
CREATE TYPE "AiLanguage" AS ENUM ('ENGLISH', 'HINDI', 'HINGLISH');
CREATE TYPE "ConversationStatus" AS ENUM ('ANSWERED', 'UNANSWERED', 'FLAGGED');
CREATE TYPE "MessageRole" AS ENUM ('USER', 'ASSISTANT');

-- 1. Knowledge Sources
CREATE TABLE "ai_knowledge_sources" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "KnowledgeCategory" NOT NULL,
    "origin" "KnowledgeOrigin" NOT NULL DEFAULT 'MANUAL',
    "publish_status" "KnowledgePublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "index_status" "AiIndexStatus" NOT NULL DEFAULT 'PENDING',
    "summary" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL,
    "structured_fields" JSONB NOT NULL DEFAULT '[]',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "source_url" TEXT,
    "external_entity_type" TEXT,
    "external_entity_id" TEXT,
    "content_hash" TEXT NOT NULL,
    "chunks_count" INTEGER NOT NULL DEFAULT 0,
    "estimated_tokens" INTEGER NOT NULL DEFAULT 0,
    "embedding_model" TEXT,
    "last_indexed_at" TIMESTAMP(3),
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_knowledge_sources_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ai_knowledge_sources_external_entity_type_external_entity_i_key"
  ON "ai_knowledge_sources"("external_entity_type", "external_entity_id");
CREATE INDEX "ai_knowledge_sources_publish_status_index_status_idx"
  ON "ai_knowledge_sources"("publish_status", "index_status");
CREATE INDEX "ai_knowledge_sources_category_idx"
  ON "ai_knowledge_sources"("category");
CREATE INDEX "ai_knowledge_sources_content_hash_idx"
  ON "ai_knowledge_sources"("content_hash");

-- 2. Uploaded Documents
CREATE TABLE "ai_documents" (
    "id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_type" "AiDocumentType" NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Custom',
    "status" "AiDocumentStatus" NOT NULL DEFAULT 'UPLOADED',
    "pages" INTEGER NOT NULL DEFAULT 0,
    "chunks_count" INTEGER NOT NULL DEFAULT 0,
    "tokens" INTEGER NOT NULL DEFAULT 0,
    "checksum" TEXT NOT NULL,
    "extracted_text" TEXT NOT NULL DEFAULT '',
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_documents_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ai_documents_checksum_key" ON "ai_documents"("checksum");
CREATE INDEX "ai_documents_status_created_at_idx" ON "ai_documents"("status", "created_at");
CREATE INDEX "ai_documents_category_idx" ON "ai_documents"("category");

-- 3. Knowledge Chunks (pgvector 768 + 'simple' tsvector for EN/HI/Hinglish hybrid search)
CREATE TABLE "ai_knowledge_chunks" (
    "id" TEXT NOT NULL,
    "knowledge_source_id" TEXT,
    "document_id" TEXT,
    "chunk_index" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "token_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "source_title" TEXT NOT NULL,
    "source_category" TEXT NOT NULL,
    "source_url" TEXT,
    "embedding_model" TEXT NOT NULL,
    "embedding_dimensions" INTEGER NOT NULL DEFAULT 768,
    "embedding" vector(768),
    "search_vector" tsvector GENERATED ALWAYS AS (
        to_tsvector('simple', coalesce("source_title", '') || ' ' || coalesce("content", ''))
    ) STORED,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_knowledge_chunks_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ai_knowledge_chunks_exactly_one_parent_chk" CHECK (
        (("knowledge_source_id" IS NOT NULL)::int + ("document_id" IS NOT NULL)::int) = 1
    )
);

ALTER TABLE "ai_knowledge_chunks"
  ADD CONSTRAINT "ai_knowledge_chunks_knowledge_source_id_fkey"
  FOREIGN KEY ("knowledge_source_id") REFERENCES "ai_knowledge_sources"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ai_knowledge_chunks"
  ADD CONSTRAINT "ai_knowledge_chunks_document_id_fkey"
  FOREIGN KEY ("document_id") REFERENCES "ai_documents"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "ai_knowledge_chunks_knowledge_source_id_chunk_index_idx"
  ON "ai_knowledge_chunks"("knowledge_source_id", "chunk_index");
CREATE INDEX "ai_knowledge_chunks_document_id_chunk_index_idx"
  ON "ai_knowledge_chunks"("document_id", "chunk_index");
CREATE INDEX "ai_knowledge_chunks_is_active_source_category_idx"
  ON "ai_knowledge_chunks"("is_active", "source_category");

-- HNSW cosine similarity index (gemini-embedding-001 @ 768 dims, client L2-normalized)
CREATE INDEX "ai_knowledge_chunks_embedding_hnsw_idx"
  ON "ai_knowledge_chunks" USING hnsw ("embedding" vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- GIN full-text index using 'simple' tokenizer (preserves Devanagari Hindi & Hinglish tokens)
CREATE INDEX "ai_knowledge_chunks_search_vector_gin_idx"
  ON "ai_knowledge_chunks" USING gin ("search_vector");

-- 4. Ingestion Jobs
CREATE TABLE "ai_ingestion_jobs" (
    "id" TEXT NOT NULL,
    "source_title" TEXT NOT NULL,
    "source_type" TEXT NOT NULL,
    "knowledge_source_id" TEXT,
    "document_id" TEXT,
    "stage" "IngestionStage" NOT NULL DEFAULT 'INGEST',
    "status" "IngestionJobStatus" NOT NULL DEFAULT 'QUEUED',
    "triggered_by" TEXT NOT NULL DEFAULT 'MANUAL',
    "idempotency_key" TEXT,
    "duration_ms" INTEGER,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 3,
    "log" TEXT NOT NULL DEFAULT '',
    "error_summary" TEXT,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "next_retry_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_ingestion_jobs_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ai_ingestion_jobs"
  ADD CONSTRAINT "ai_ingestion_jobs_knowledge_source_id_fkey"
  FOREIGN KEY ("knowledge_source_id") REFERENCES "ai_knowledge_sources"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ai_ingestion_jobs"
  ADD CONSTRAINT "ai_ingestion_jobs_document_id_fkey"
  FOREIGN KEY ("document_id") REFERENCES "ai_documents"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "ai_ingestion_jobs_status_next_retry_at_idx"
  ON "ai_ingestion_jobs"("status", "next_retry_at");
CREATE INDEX "ai_ingestion_jobs_source_type_created_at_idx"
  ON "ai_ingestion_jobs"("source_type", "created_at");
CREATE INDEX "ai_ingestion_jobs_knowledge_source_id_idx"
  ON "ai_ingestion_jobs"("knowledge_source_id");
CREATE INDEX "ai_ingestion_jobs_document_id_idx"
  ON "ai_ingestion_jobs"("document_id");

-- 5. AI Configuration (singleton, non-secret runtime settings only)
CREATE TABLE "ai_configurations" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "llm_provider" TEXT NOT NULL DEFAULT 'Google Gemini',
    "llm_model" TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
    "temperature" DOUBLE PRECISION NOT NULL DEFAULT 0.3,
    "max_tokens" INTEGER NOT NULL DEFAULT 700,
    "embedding_provider" TEXT NOT NULL DEFAULT 'Google Gemini',
    "embedding_model" TEXT NOT NULL DEFAULT 'gemini-embedding-001',
    "embedding_dimensions" INTEGER NOT NULL DEFAULT 768,
    "chunk_size" INTEGER NOT NULL DEFAULT 500,
    "chunk_overlap" INTEGER NOT NULL DEFAULT 80,
    "auto_detect_language" BOOLEAN NOT NULL DEFAULT true,
    "supported_languages" "AiLanguage"[] DEFAULT ARRAY['ENGLISH', 'HINDI', 'HINGLISH']::"AiLanguage"[],
    "fallback_language" "AiLanguage" NOT NULL DEFAULT 'ENGLISH',
    "top_k" INTEGER NOT NULL DEFAULT 5,
    "similarity_threshold" DOUBLE PRECISION NOT NULL DEFAULT 0.35,
    "hybrid_search" BOOLEAN NOT NULL DEFAULT true,
    "strict_grounded_mode" BOOLEAN NOT NULL DEFAULT true,
    "show_citations" BOOLEAN NOT NULL DEFAULT true,
    "persona_preset" TEXT NOT NULL DEFAULT 'Friendly Editorial',
    "system_instructions" TEXT NOT NULL DEFAULT '',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_configurations_pkey" PRIMARY KEY ("id")
);

-- Seed default non-secret configuration row
INSERT INTO "ai_configurations" ("id", "updated_at")
VALUES ('default', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- 6. Conversations
CREATE TABLE "ai_conversations" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "is_playground" BOOLEAN NOT NULL DEFAULT false,
    "first_question" TEXT NOT NULL,
    "language" "AiLanguage" NOT NULL DEFAULT 'ENGLISH',
    "status" "ConversationStatus" NOT NULL DEFAULT 'ANSWERED',
    "feedback" TEXT,
    "message_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_conversations_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_conversations_session_id_created_at_idx"
  ON "ai_conversations"("session_id", "created_at");
CREATE INDEX "ai_conversations_is_playground_status_created_at_idx"
  ON "ai_conversations"("is_playground", "status", "created_at");
CREATE INDEX "ai_conversations_language_idx"
  ON "ai_conversations"("language");

-- 7. Conversation Messages
CREATE TABLE "ai_conversation_messages" (
    "id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "role" "MessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "language" "AiLanguage" NOT NULL DEFAULT 'ENGLISH',
    "citations" JSONB,
    "retrieved_chunks" JSONB,
    "feedback" TEXT,
    "feedback_note" TEXT,
    "latency_ms" INTEGER,
    "prompt_tokens" INTEGER,
    "completion_tokens" INTEGER,
    "estimated_cost_usd" DOUBLE PRECISION,
    "is_error" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_conversation_messages_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ai_conversation_messages"
  ADD CONSTRAINT "ai_conversation_messages_conversation_id_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "ai_conversations"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "ai_conversation_messages_conversation_id_created_at_idx"
  ON "ai_conversation_messages"("conversation_id", "created_at");
CREATE INDEX "ai_conversation_messages_feedback_idx"
  ON "ai_conversation_messages"("feedback");
CREATE INDEX "ai_conversation_messages_is_error_created_at_idx"
  ON "ai_conversation_messages"("is_error", "created_at");
