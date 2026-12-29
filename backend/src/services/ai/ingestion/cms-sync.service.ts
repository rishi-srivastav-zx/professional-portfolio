import crypto from "node:crypto";
import type {
  AiIndexStatus,
  ContentItem,
  Experience,
  IngestionJobStatus,
  KnowledgeCategory,
  KnowledgePublishStatus,
  Prisma,
  PrismaClient,
  Project,
  Service,
  Testimonial,
} from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { AppError } from "../../../utils/appError.js";
import { sanitizeErrorMessage } from "../../../utils/logger.js";
import { GeminiEmbeddingProvider } from "../providers/gemini-embedding.provider.js";
import type { EmbeddingProvider, StoredChunkInput } from "../types.js";
import { PgVectorStore, type VectorStoreAdapter } from "../vector/pgvector.store.js";
import { chunkDocumentSections } from "./chunker.js";
import { getActiveChunkingConfig } from "./pipeline.service.js";

export type CmsEntityType =
  | "PROJECT"
  | "EXPERIENCE"
  | "SERVICE"
  | "TESTIMONIAL"
  | "BLOG";

export interface NormalizedKnowledgePayload {
  externalEntityType: CmsEntityType;
  externalEntityId: string;
  title: string;
  category: KnowledgeCategory;
  publishStatus: KnowledgePublishStatus;
  summary: string;
  content: string;
  structuredFields: Array<{ key: string; value: string }>;
  tags: string[];
  sourceUrl: string | null;
  contentHash: string;
}

function computeContentHash(payload: {
  title: string;
  category: string;
  summary: string;
  content: string;
  structuredFields: Array<{ key: string; value: string }>;
  tags: string[];
  sourceUrl: string | null;
}): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractBlogContentText(content: Prisma.JsonValue): string {
  if (typeof content === "string") {
    return stripHtml(content);
  }

  if (Array.isArray(content)) {
    const parts: string[] = [];
    for (const block of content) {
      if (!block || typeof block !== "object") continue;
      const b = block as Record<string, unknown>;
      if (typeof b.text === "string") parts.push(stripHtml(b.text));
      else if (typeof b.content === "string") parts.push(stripHtml(b.content));
      else if (typeof b.html === "string") parts.push(stripHtml(b.html));
      else if (Array.isArray(b.items)) {
        for (const item of b.items) {
          if (typeof item === "string") parts.push(`- ${stripHtml(item)}`);
        }
      } else if (typeof b.code === "string") {
        parts.push(b.code);
      }
    }
    return parts.filter(Boolean).join("\n\n").trim();
  }

  if (content && typeof content === "object") {
    const obj = content as Record<string, unknown>;
    if (typeof obj.html === "string") return stripHtml(obj.html);
    if (typeof obj.text === "string") return stripHtml(obj.text);
  }

  return "";
}

export function normalizeProject(project: Project): NormalizedKnowledgePayload {
  const publishStatus: KnowledgePublishStatus =
    project.status.toLowerCase() === "published" ? "PUBLISHED" : "DRAFT";

  const structuredFields = [
    { key: "Category", value: project.category },
    { key: "Technologies", value: project.technologies.join(", ") },
    ...(project.liveUrl ? [{ key: "Live URL", value: project.liveUrl }] : []),
    ...(project.githubUrl ? [{ key: "GitHub URL", value: project.githubUrl }] : []),
  ].filter((f) => f.value.trim().length > 0);

  const lines = [
    `Project: ${project.title}`,
    `Category: ${project.category}`,
    project.description,
    project.longDescription,
    project.technologies.length ? `Tech Stack: ${project.technologies.join(", ")}` : "",
    project.liveUrl ? `Live URL: ${project.liveUrl}` : "",
    project.githubUrl ? `GitHub URL: ${project.githubUrl}` : "",
  ].filter((l) => l && l.trim().length > 0);

  const content = lines.join("\n\n").trim();
  const base = {
    title: project.title,
    category: "PROJECTS" as const,
    summary: project.description,
    content,
    structuredFields,
    tags: project.technologies,
    sourceUrl: project.liveUrl || "/#portfolio",
  };

  return {
    externalEntityType: "PROJECT",
    externalEntityId: project.id,
    publishStatus,
    ...base,
    contentHash: computeContentHash(base),
  };
}

export function normalizeExperience(exp: Experience): NormalizedKnowledgePayload {
  const title = `${exp.organization} — ${exp.title}`;
  const structuredFields = [
    { key: "Organization", value: exp.organization },
    { key: "Role", value: exp.title },
    { key: "Period", value: exp.year },
    { key: "Current", value: exp.isCurrent ? "Yes" : "No" },
  ];
  const content = [
    `Work Experience: ${exp.title} at ${exp.organization}`,
    `Timeline: ${exp.year}${exp.isCurrent ? " (Current role)" : ""}`,
  ].join("\n\n");

  const base = {
    title,
    category: "EXPERIENCE" as const,
    summary: `${exp.title} at ${exp.organization} (${exp.year})`,
    content,
    structuredFields,
    tags: ["Experience", exp.organization, ...(exp.isCurrent ? ["Current"] : [])],
    sourceUrl: "/#experience",
  };

  return {
    externalEntityType: "EXPERIENCE",
    externalEntityId: exp.id,
    publishStatus: "PUBLISHED",
    ...base,
    contentHash: computeContentHash(base),
  };
}

export function normalizeService(service: Service): NormalizedKnowledgePayload {
  const publishStatus: KnowledgePublishStatus = service.visible ? "PUBLISHED" : "DRAFT";
  const structuredFields = [
    { key: "Service Number", value: service.number },
    ...(service.features.length
      ? [{ key: "Deliverables", value: service.features.join(", ") }]
      : []),
  ];

  const content = [
    `Service: ${service.title}`,
    service.description,
    service.features.length ? `Features & Deliverables:\n${service.features.map((f) => `- ${f}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .trim();

  const base = {
    title: service.title,
    category: "SERVICES" as const,
    summary: service.description,
    content,
    structuredFields,
    tags: ["Service", ...service.features.slice(0, 5)],
    sourceUrl: "/services",
  };

  return {
    externalEntityType: "SERVICE",
    externalEntityId: service.id,
    publishStatus,
    ...base,
    contentHash: computeContentHash(base),
  };
}

export function normalizeTestimonial(item: Testimonial): NormalizedKnowledgePayload {
  const publishStatus: KnowledgePublishStatus = item.visible ? "PUBLISHED" : "DRAFT";
  const title = `Client Testimonial — ${item.clientName}`;
  const structuredFields = [
    { key: "Client", value: item.clientName },
    ...(item.role ? [{ key: "Role", value: item.role }] : []),
    ...(item.company ? [{ key: "Company", value: item.company }] : []),
    { key: "Rating", value: `${item.rating}/5` },
  ];
  const content = [
    `Testimonial from ${item.clientName}${item.role ? `, ${item.role}` : ""}${item.company ? ` at ${item.company}` : ""}`,
    `"${item.quote}"`,
    `Rating: ${item.rating}/5`,
  ].join("\n\n");

  const base = {
    title,
    category: "ACHIEVEMENTS" as const,
    summary: item.quote.slice(0, 180),
    content,
    structuredFields,
    tags: ["Testimonial", ...(item.company ? [item.company] : [])],
    sourceUrl: "/#testimonials",
  };

  return {
    externalEntityType: "TESTIMONIAL",
    externalEntityId: item.id,
    publishStatus,
    ...base,
    contentHash: computeContentHash(base),
  };
}

export function normalizeBlogPost(post: ContentItem): NormalizedKnowledgePayload {
  const publishStatus: KnowledgePublishStatus =
    post.status === "LIVE" ? "PUBLISHED" : "DRAFT";

  const bodyText = extractBlogContentText(post.content);
  const structuredFields = [
    { key: "Category", value: post.category },
    { key: "Author", value: post.author },
    { key: "Read Time", value: post.readTime },
    ...(post.publishedAt
      ? [{ key: "Published At", value: post.publishedAt.toISOString().slice(0, 10) }]
      : []),
  ];

  const content = [
    `Article: ${post.title}`,
    post.excerpt,
    bodyText,
  ]
    .filter((s) => s && s.trim().length > 0)
    .join("\n\n")
    .trim();

  const base = {
    title: post.title,
    category: "CUSTOM" as const,
    summary: post.excerpt,
    content,
    structuredFields,
    tags: post.tags,
    sourceUrl: `/blog/${post.slug}`,
  };

  return {
    externalEntityType: "BLOG",
    externalEntityId: post.id,
    publishStatus,
    ...base,
    contentHash: computeContentHash(base),
  };
}

export interface CmsSyncDeps {
  prisma?: PrismaClient;
  embeddingProvider?: EmbeddingProvider;
  vectorStore?: VectorStoreAdapter;
}

export interface SyncEntityResult {
  action: "indexed" | "skipped" | "unpublished" | "deleted";
  sourceId?: string;
  jobId?: string;
  chunksCount?: number;
}

export interface BulkSyncSummary {
  totalScanned: number;
  indexed: number;
  skipped: number;
  unpublished: number;
  deleted: number;
  failed: number;
  errors: Array<{ entityType: string; entityId: string; message: string }>;
}

/**
 * Multi-instance-safe job claim using conditional UPDATE.
 * Only one worker/instance can transition a job into RUNNING at a time.
 */
export async function claimIngestionJob(
  prisma: PrismaClient,
  jobId: string,
): Promise<boolean> {
  const claimed = await prisma.ingestionJob.updateMany({
    where: {
      id: jobId,
      status: { in: ["QUEUED", "FAILED"] },
    },
    data: {
      status: "RUNNING",
      startedAt: new Date(),
      attempts: { increment: 1 },
      completedAt: null,
      errorSummary: null,
    },
  });
  return claimed.count === 1;
}

export class CmsKnowledgeSyncService {
  private readonly prisma: PrismaClient;
  private readonly embeddingProvider: EmbeddingProvider;
  private readonly vectorStore: VectorStoreAdapter;

  constructor(deps: CmsSyncDeps = {}) {
    this.prisma = deps.prisma ?? defaultPrisma;
    this.embeddingProvider = deps.embeddingProvider ?? new GeminiEmbeddingProvider();
    this.vectorStore =
      deps.vectorStore ??
      new PgVectorStore({
        prisma: this.prisma,
        dimensions: this.embeddingProvider.dimensions,
      });
  }

  private async loadNormalizedEntity(
    entityType: CmsEntityType,
    entityId: string,
  ): Promise<NormalizedKnowledgePayload | null> {
    switch (entityType) {
      case "PROJECT": {
        const row = await this.prisma.project.findUnique({ where: { id: entityId } });
        return row ? normalizeProject(row) : null;
      }
      case "EXPERIENCE": {
        const row = await this.prisma.experience.findUnique({ where: { id: entityId } });
        return row ? normalizeExperience(row) : null;
      }
      case "SERVICE": {
        const row = await this.prisma.service.findUnique({ where: { id: entityId } });
        return row ? normalizeService(row) : null;
      }
      case "TESTIMONIAL": {
        const row = await this.prisma.testimonial.findUnique({ where: { id: entityId } });
        return row ? normalizeTestimonial(row) : null;
      }
      case "BLOG": {
        const row = await this.prisma.contentItem.findUnique({ where: { id: entityId } });
        return row ? normalizeBlogPost(row) : null;
      }
    }
  }

  private async deactivateSourceChunks(sourceId: string): Promise<void> {
    await this.prisma.$executeRaw`
      UPDATE "ai_knowledge_chunks"
      SET "is_active" = false
      WHERE "knowledge_source_id" = ${sourceId}
    `;
  }

  private async activateSourceChunks(sourceId: string): Promise<void> {
    await this.prisma.$executeRaw`
      UPDATE "ai_knowledge_chunks"
      SET "is_active" = true
      WHERE "knowledge_source_id" = ${sourceId}
    `;
  }

  public async syncEntity(params: {
    entityType: CmsEntityType;
    entityId: string;
    triggeredBy?: "AUTO_SYNC" | "MANUAL" | "RETRY";
    forceReindex?: boolean;
  }): Promise<SyncEntityResult> {
    const normalized = await this.loadNormalizedEntity(params.entityType, params.entityId);

    const existing = await this.prisma.knowledgeSource.findUnique({
      where: {
        externalEntityType_externalEntityId: {
          externalEntityType: params.entityType,
          externalEntityId: params.entityId,
        },
      },
    });

    // Entity deleted from CMS → remove knowledge source & cascade chunks
    if (!normalized) {
      if (existing) {
        await this.prisma.knowledgeSource.delete({ where: { id: existing.id } });
        return { action: "deleted", sourceId: existing.id };
      }
      return { action: "skipped" };
    }

    // Unpublished/draft/hidden content → deactivate chunks so public RAG cannot retrieve it
    if (normalized.publishStatus !== "PUBLISHED") {
      if (existing) {
        await this.prisma.$transaction(async (tx) => {
          await tx.knowledgeSource.update({
            where: { id: existing.id },
            data: {
              title: normalized.title,
              publishStatus: "DRAFT",
              indexStatus: existing.chunksCount > 0 ? "STALE" : "PENDING",
              contentHash: normalized.contentHash,
              summary: normalized.summary,
              content: normalized.content,
              structuredFields: normalized.structuredFields as Prisma.InputJsonValue,
              tags: normalized.tags,
              sourceUrl: normalized.sourceUrl,
            },
          });
          await tx.$executeRaw`
            UPDATE "ai_knowledge_chunks"
            SET "is_active" = false
            WHERE "knowledge_source_id" = ${existing.id}
          `;
        });
        return { action: "unpublished", sourceId: existing.id };
      }
      // Never index brand-new unpublished drafts into the public knowledge base
      return { action: "skipped" };
    }

    // Skip unnecessary re-embedding when content hash is unchanged and source is already INDEXED
    if (
      existing &&
      !params.forceReindex &&
      existing.contentHash === normalized.contentHash &&
      existing.indexStatus === "INDEXED" &&
      existing.chunksCount > 0
    ) {
      if (existing.publishStatus !== "PUBLISHED") {
        await this.prisma.knowledgeSource.update({
          where: { id: existing.id },
          data: { publishStatus: "PUBLISHED" },
        });
        await this.activateSourceChunks(existing.id);
      }
      return { action: "skipped", sourceId: existing.id, chunksCount: existing.chunksCount };
    }

    const source = existing
      ? await this.prisma.knowledgeSource.update({
          where: { id: existing.id },
          data: {
            title: normalized.title,
            category: normalized.category,
            origin: "CMS_SYNC",
            publishStatus: "PUBLISHED",
            indexStatus: "PROCESSING",
            summary: normalized.summary,
            content: normalized.content,
            structuredFields: normalized.structuredFields as Prisma.InputJsonValue,
            tags: normalized.tags,
            sourceUrl: normalized.sourceUrl,
            contentHash: normalized.contentHash,
            errorMessage: null,
          },
        })
      : await this.prisma.knowledgeSource.create({
          data: {
            title: normalized.title,
            category: normalized.category,
            origin: "CMS_SYNC",
            publishStatus: "PUBLISHED",
            indexStatus: "PROCESSING",
            summary: normalized.summary,
            content: normalized.content,
            structuredFields: normalized.structuredFields as Prisma.InputJsonValue,
            tags: normalized.tags,
            sourceUrl: normalized.sourceUrl,
            externalEntityType: normalized.externalEntityType,
            externalEntityId: normalized.externalEntityId,
            contentHash: normalized.contentHash,
          },
        });

    const idempotencyKey = `${params.entityType}:${params.entityId}:${normalized.contentHash.slice(0, 16)}`;
    const job = await this.prisma.ingestionJob.create({
      data: {
        sourceTitle: source.title,
        sourceType: "KNOWLEDGE",
        knowledgeSourceId: source.id,
        stage: "CHUNK",
        status: "QUEUED",
        triggeredBy: params.triggeredBy ?? "AUTO_SYNC",
        idempotencyKey,
        attempts: 0,
        maxAttempts: 3,
        log: `[${new Date().toISOString()}] [INGEST] Queued CMS sync for ${params.entityType}:${params.entityId}.`,
      },
    });

    const claimed = await claimIngestionJob(this.prisma, job.id);
    if (!claimed) {
      return { action: "skipped", sourceId: source.id, jobId: job.id };
    }

    const startedAt = Date.now();
    try {
      const cfg = await getActiveChunkingConfig(this.prisma);
      const chunks = chunkDocumentSections(
        [{ index: 0, heading: source.title, text: source.content }],
        {
          chunkSize: cfg.chunkSize,
          chunkOverlap: cfg.chunkOverlap,
          baseMetadata: {
            origin: "CMS_SYNC",
            externalEntityType: normalized.externalEntityType,
            externalEntityId: normalized.externalEntityId,
          },
        },
      );

      if (chunks.length === 0) {
        throw new AppError("Normalized CMS record produced zero usable text chunks.", 422);
      }

      await this.prisma.ingestionJob.update({
        where: { id: job.id },
        data: { stage: "EMBED" },
      });

      // External Gemini call runs strictly OUTSIDE any DB transaction
      const vectors = await this.embeddingProvider.embedDocuments(
        chunks.map((c) => c.content),
        { taskType: "RETRIEVAL_DOCUMENT" },
      );

      const storedInputs: StoredChunkInput[] = chunks.map((chunk, idx) => ({
        knowledgeSourceId: source.id,
        documentId: null,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        tokenCount: chunk.tokenCount,
        metadata: chunk.metadata,
        sourceTitle: source.title,
        sourceCategory: source.category,
        sourceUrl: source.sourceUrl,
        embeddingModel: this.embeddingProvider.modelName,
        embeddingDimensions: this.embeddingProvider.dimensions,
        embedding: vectors[idx],
        isActive: true,
      }));

      // Atomic replacement preserves old indexed chunks if embedding failed above
      const { insertedCount } = await this.vectorStore.replaceKnowledgeSourceChunks(
        source.id,
        storedInputs,
      );

      const durationMs = Date.now() - startedAt;
      await this.prisma.ingestionJob.update({
        where: { id: job.id },
        data: {
          stage: "INDEX",
          status: "COMPLETED",
          durationMs,
          completedAt: new Date(),
          errorSummary: null,
          log: `${job.log}\n[${new Date().toISOString()}] [INDEX] Indexed ${insertedCount} chunk(s) in ${durationMs}ms.`,
        },
      });

      return {
        action: "indexed",
        sourceId: source.id,
        jobId: job.id,
        chunksCount: insertedCount,
      };
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      const safeError = sanitizeErrorMessage(error).slice(0, 400);

      await this.prisma.knowledgeSource
        .update({
          where: { id: source.id },
          data: {
            indexStatus: "ERROR",
            errorMessage: safeError,
          },
        })
        .catch(() => undefined);

      await this.prisma.ingestionJob
        .update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            durationMs,
            completedAt: new Date(),
            errorSummary: safeError,
            log: `${job.log}\n[${new Date().toISOString()}] [ERROR] ${safeError}`,
          },
        })
        .catch(() => undefined);

      throw error;
    }
  }

  public async deleteEntitySource(
    entityType: CmsEntityType,
    entityId: string,
  ): Promise<boolean> {
    const existing = await this.prisma.knowledgeSource.findUnique({
      where: {
        externalEntityType_externalEntityId: {
          externalEntityType: entityType,
          externalEntityId: entityId,
        },
      },
      select: { id: true },
    });

    if (!existing) {
      return false;
    }

    await this.prisma.knowledgeSource.delete({ where: { id: existing.id } });
    return true;
  }

  public async syncSourceById(
    sourceId: string,
    options?: { forceReindex?: boolean; triggeredBy?: "MANUAL" | "RETRY" },
  ): Promise<SyncEntityResult> {
    const source = await this.prisma.knowledgeSource.findUnique({ where: { id: sourceId } });
    if (!source) {
      throw new AppError("Knowledge source not found.", 404);
    }

    if (source.externalEntityType && source.externalEntityId) {
      return this.syncEntity({
        entityType: source.externalEntityType as CmsEntityType,
        entityId: source.externalEntityId,
        triggeredBy: options?.triggeredBy ?? "MANUAL",
        forceReindex: options?.forceReindex ?? true,
      });
    }

    throw new AppError("Manual non-CMS knowledge source re-indexing is not yet supported here.", 400);
  }

  public async retryKnowledgeJob(jobId: string): Promise<SyncEntityResult> {
    const job = await this.prisma.ingestionJob.findUnique({ where: { id: jobId } });
    if (!job) {
      throw new AppError("Ingestion job not found.", 404);
    }
    if (job.sourceType !== "KNOWLEDGE" || !job.knowledgeSourceId) {
      throw new AppError("Job is not linked to a knowledge source.", 400);
    }
    if (job.status === "RUNNING") {
      throw new AppError("Job is already running.", 409);
    }
    if (job.attempts >= job.maxAttempts) {
      throw new AppError(`Maximum retry attempts (${job.maxAttempts}) reached.`, 409);
    }

    const claimed = await claimIngestionJob(this.prisma, job.id);
    if (!claimed) {
      throw new AppError("Job was already claimed by another worker.", 409);
    }

    return this.syncSourceById(job.knowledgeSourceId, {
      forceReindex: true,
      triggeredBy: "RETRY",
    });
  }

  public async syncAllCmsSources(options?: {
    forceReindex?: boolean;
  }): Promise<BulkSyncSummary> {
    const summary: BulkSyncSummary = {
      totalScanned: 0,
      indexed: 0,
      skipped: 0,
      unpublished: 0,
      deleted: 0,
      failed: 0,
      errors: [],
    };

    const [projects, experiences, services, testimonials, blogs, existingSources] =
      await Promise.all([
        this.prisma.project.findMany({ select: { id: true } }),
        this.prisma.experience.findMany({ select: { id: true } }),
        this.prisma.service.findMany({ select: { id: true } }),
        this.prisma.testimonial.findMany({ select: { id: true } }),
        this.prisma.contentItem.findMany({ select: { id: true } }),
        this.prisma.knowledgeSource.findMany({
          where: { origin: "CMS_SYNC" },
          select: { id: true, externalEntityType: true, externalEntityId: true },
        }),
      ]);

    const targets: Array<{ entityType: CmsEntityType; entityId: string }> = [
      ...projects.map((p) => ({ entityType: "PROJECT" as const, entityId: p.id })),
      ...experiences.map((e) => ({ entityType: "EXPERIENCE" as const, entityId: e.id })),
      ...services.map((s) => ({ entityType: "SERVICE" as const, entityId: s.id })),
      ...testimonials.map((t) => ({ entityType: "TESTIMONIAL" as const, entityId: t.id })),
      ...blogs.map((b) => ({ entityType: "BLOG" as const, entityId: b.id })),
    ];

    const liveKeys = new Set(targets.map((t) => `${t.entityType}:${t.entityId}`));
    summary.totalScanned = targets.length;

    for (const target of targets) {
      try {
        const res = await this.syncEntity({
          ...target,
          triggeredBy: "MANUAL",
          forceReindex: options?.forceReindex,
        });
        summary[res.action] += 1;
      } catch (err) {
        summary.failed += 1;
        summary.errors.push({
          entityType: target.entityType,
          entityId: target.entityId,
          message: sanitizeErrorMessage(err).slice(0, 180),
        });
      }
    }

    // Clean up orphaned CMS_SYNC sources whose records were deleted
    for (const src of existingSources) {
      if (!src.externalEntityType || !src.externalEntityId) continue;
      if (!liveKeys.has(`${src.externalEntityType}:${src.externalEntityId}`)) {
        await this.prisma.knowledgeSource.delete({ where: { id: src.id } }).catch(() => undefined);
        summary.deleted += 1;
      }
    }

    return summary;
  }

  public async listSources(params: {
    page: number;
    limit: number;
    category?: KnowledgeCategory;
    publishStatus?: KnowledgePublishStatus;
    indexStatus?: AiIndexStatus;
    search?: string;
  }) {
    const page = Math.max(1, params.page);
    const limit = Math.min(100, Math.max(1, params.limit));
    const skip = (page - 1) * limit;

    const where: Prisma.KnowledgeSourceWhereInput = {};
    if (params.category) where.category = params.category;
    if (params.publishStatus) where.publishStatus = params.publishStatus;
    if (params.indexStatus) where.indexStatus = params.indexStatus;
    if (params.search?.trim()) {
      where.title = { contains: params.search.trim(), mode: "insensitive" };
    }

    const [items, total] = await Promise.all([
      this.prisma.knowledgeSource.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.knowledgeSource.count({ where }),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  public async getSourceDetails(sourceId: string) {
    const source = await this.prisma.knowledgeSource.findUnique({
      where: { id: sourceId },
      include: {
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
    if (!source) {
      throw new AppError("Knowledge source not found.", 404);
    }
    return source;
  }

  public async getSourceStatus(sourceId: string) {
    const source = await this.prisma.knowledgeSource.findUnique({
      where: { id: sourceId },
      select: {
        id: true,
        title: true,
        publishStatus: true,
        indexStatus: true,
        chunksCount: true,
        estimatedTokens: true,
        lastIndexedAt: true,
        errorMessage: true,
        jobs: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
    if (!source) {
      throw new AppError("Knowledge source not found.", 404);
    }
    return {
      ...source,
      latestJob: source.jobs[0] ?? null,
    };
  }

  public async deleteSource(sourceId: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.knowledgeSource.findUnique({
      where: { id: sourceId },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError("Knowledge source not found.", 404);
    }
    await this.prisma.knowledgeSource.delete({ where: { id: sourceId } });
    return { deleted: true };
  }

  public async listJobs(params: {
    page: number;
    limit: number;
    status?: IngestionJobStatus;
    sourceType?: string;
  }) {
    const page = Math.max(1, params.page);
    const limit = Math.min(100, Math.max(1, params.limit));
    const skip = (page - 1) * limit;

    const where: Prisma.IngestionJobWhereInput = {};
    if (params.status) where.status = params.status;
    if (params.sourceType) where.sourceType = params.sourceType;

    const [items, total] = await Promise.all([
      this.prisma.ingestionJob.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.ingestionJob.count({ where }),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Efficient aggregate statistics — never loads chunk rows into memory.
   */
  public async getKnowledgeBaseStats() {
    const [
      totalSources,
      publishedSources,
      unpublishedSources,
      indexedSources,
      staleSources,
      errorSources,
      totalDocuments,
      indexedDocuments,
      failedDocuments,
      totalChunks,
      activeChunks,
      completedJobs,
      failedJobs,
      pendingJobs,
      runningJobs,
      lastCompletedJob,
    ] = await Promise.all([
      this.prisma.knowledgeSource.count(),
      this.prisma.knowledgeSource.count({ where: { publishStatus: "PUBLISHED" } }),
      this.prisma.knowledgeSource.count({ where: { publishStatus: "DRAFT" } }),
      this.prisma.knowledgeSource.count({ where: { indexStatus: "INDEXED" } }),
      this.prisma.knowledgeSource.count({ where: { indexStatus: "STALE" } }),
      this.prisma.knowledgeSource.count({ where: { indexStatus: "ERROR" } }),
      this.prisma.aiDocument.count(),
      this.prisma.aiDocument.count({ where: { status: "INDEXED" } }),
      this.prisma.aiDocument.count({ where: { status: "FAILED" } }),
      this.prisma.knowledgeChunk.count(),
      this.prisma.knowledgeChunk.count({ where: { isActive: true } }),
      this.prisma.ingestionJob.count({ where: { status: "COMPLETED" } }),
      this.prisma.ingestionJob.count({ where: { status: "FAILED" } }),
      this.prisma.ingestionJob.count({ where: { status: "QUEUED" } }),
      this.prisma.ingestionJob.count({ where: { status: "RUNNING" } }),
      this.prisma.ingestionJob.findFirst({
        where: { status: "COMPLETED" },
        orderBy: { completedAt: "desc" },
        select: { completedAt: true, sourceTitle: true, sourceType: true },
      }),
    ]);

    return {
      sources: {
        total: totalSources,
        published: publishedSources,
        unpublished: unpublishedSources,
        indexed: indexedSources,
        stale: staleSources,
        error: errorSources,
      },
      documents: {
        total: totalDocuments,
        indexed: indexedDocuments,
        failed: failedDocuments,
      },
      chunks: {
        total: totalChunks,
        active: activeChunks,
      },
      jobs: {
        completed: completedJobs,
        failed: failedJobs,
        pending: pendingJobs,
        running: runningJobs,
        lastSuccessfulSyncAt: lastCompletedJob?.completedAt ?? null,
        lastSuccessfulSource: lastCompletedJob?.sourceTitle ?? null,
      },
    };
  }
}
