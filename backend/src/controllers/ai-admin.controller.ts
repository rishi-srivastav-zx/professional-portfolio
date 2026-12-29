import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database.js";
import {
  getSafeAiConfiguration,
  updateAiConfiguration,
} from "../services/ai/config.service.js";
import { CmsKnowledgeSyncService } from "../services/ai/ingestion/cms-sync.service.js";
import { DocumentIngestionService } from "../services/ai/ingestion/pipeline.service.js";
import { AppError } from "../utils/appError.js";
import {
  listDocumentsQuerySchema,
  listJobsQuerySchema,
  listSourcesQuerySchema,
  syncRequestSchema,
  updateAiConfigSchema,
  uploadDocumentMetaSchema,
  uuidParamSchema,
} from "../validators/ai.validator.js";

const defaultIngestionService = new DocumentIngestionService();
const defaultCmsSyncService = new CmsKnowledgeSyncService();

export async function uploadDocument(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError("Please attach a PDF or DOCX file under the 'file' field.", 400);
    }

    const meta = uploadDocumentMetaSchema.parse(req.body ?? {});
    const result = await defaultIngestionService.ingestUploadedDocument({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      declaredMimeType: req.file.mimetype,
      category: meta.category,
      forceReprocess: meta.forceReprocess,
    });

    res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "Document reprocessed and re-indexed successfully."
        : "Document uploaded and indexed successfully.",
      data: {
        document: {
          id: result.document.id,
          fileName: result.document.fileName,
          fileType: result.document.fileType,
          mimeType: result.document.mimeType,
          sizeBytes: result.document.sizeBytes,
          category: result.document.category,
          status: result.document.status,
          pages: result.document.pages,
          chunksCount: result.document.chunksCount,
          tokens: result.document.tokens,
          checksum: result.document.checksum,
          createdAt: result.document.createdAt,
          updatedAt: result.document.updatedAt,
        },
        job: result.job,
        chunksCreated: result.chunksCreated,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = listDocumentsQuerySchema.parse(req.query);
    const data = await defaultIngestionService.listDocuments(query);

    res.status(200).json({
      success: true,
      data: data.items,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDocumentDetails(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const document = await defaultIngestionService.getDocumentDetails(id);

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDocumentIngestionStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const status = await defaultIngestionService.getIngestionStatus(id);

    res.status(200).json({
      success: true,
      data: status,
    });
  } catch (error) {
    next(error);
  }
}

export async function retryIngestionJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const job = await prisma.ingestionJob.findUnique({
      where: { id },
      select: { sourceType: true },
    });

    if (!job) {
      throw new AppError("Ingestion job not found.", 404);
    }

    if (job.sourceType === "KNOWLEDGE") {
      const result = await defaultCmsSyncService.retryKnowledgeJob(id);
      res.status(200).json({
        success: true,
        message: "Knowledge synchronization job retried successfully.",
        data: result,
      });
      return;
    }

    const result = await defaultIngestionService.retryDocumentJob(id);

    res.status(200).json({
      success: true,
      message: "Ingestion job retried and completed successfully.",
      data: {
        document: {
          id: result.document.id,
          fileName: result.document.fileName,
          status: result.document.status,
          pages: result.document.pages,
          chunksCount: result.document.chunksCount,
          tokens: result.document.tokens,
          updatedAt: result.document.updatedAt,
        },
        job: result.job,
        chunksCreated: result.chunksCreated,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const result = await defaultIngestionService.deleteDocument(id);

    res.status(200).json({
      success: true,
      message: "Document and associated chunks deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getIngestionStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await defaultIngestionService.getIngestionStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================================
// Step 04D — Knowledge Sources, CMS Sync, Job History & AI Config Handlers
// ============================================================================

export async function listKnowledgeSources(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = listSourcesQuerySchema.parse(req.query);
    const data = await defaultCmsSyncService.listSources(query);
    res.status(200).json({
      success: true,
      data: data.items,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getKnowledgeSourceDetails(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const source = await defaultCmsSyncService.getSourceDetails(id);
    res.status(200).json({ success: true, data: source });
  } catch (error) {
    next(error);
  }
}

export async function getKnowledgeSourceStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const status = await defaultCmsSyncService.getSourceStatus(id);
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
}

export async function syncAllCmsSources(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = syncRequestSchema.parse(req.body);
    const summary = await defaultCmsSyncService.syncAllCmsSources(body);
    res.status(200).json({
      success: true,
      message: "CMS knowledge synchronization completed.",
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}

export async function syncSingleKnowledgeSource(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const body = syncRequestSchema.parse(req.body);
    const result = await defaultCmsSyncService.syncSourceById(id, {
      forceReindex: body.forceReindex ?? true,
      triggeredBy: "MANUAL",
    });
    res.status(200).json({
      success: true,
      message: "Knowledge source synchronized.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteKnowledgeSource(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const result = await defaultCmsSyncService.deleteSource(id);
    res.status(200).json({
      success: true,
      message: "Knowledge source and associated chunks deleted.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function listIngestionJobs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = listJobsQuerySchema.parse(req.query);
    const data = await defaultCmsSyncService.listJobs(query);
    res.status(200).json({
      success: true,
      data: data.items,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getKnowledgeBaseStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await defaultCmsSyncService.getKnowledgeBaseStats();
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function getAiConfig(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await getSafeAiConfiguration();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function putAiConfig(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = updateAiConfigSchema.parse(req.body);
    const result = await updateAiConfiguration(body, {
      actorId: req.user?.id,
    });
    res.status(200).json({
      success: true,
      message:
        result.markedStaleCount > 0
          ? `Configuration updated. ${result.markedStaleCount} knowledge source(s) marked stale for re-indexing.`
          : "AI configuration updated.",
      data: result.data,
      markedStaleCount: result.markedStaleCount,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================================
// AI Leads Management (captured visitor name & phone from chatbot)
// ============================================================================

export async function listAiLeads(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const skip = (page - 1) * limit;

    const where = {
      isPlayground: false,
      OR: [{ visitorName: { not: null } }, { visitorPhone: { not: null } }],
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { visitorName: { contains: search, mode: "insensitive" as const } },
                  { visitorPhone: { contains: search, mode: "insensitive" as const } },
                  { firstQuestion: { contains: search, mode: "insensitive" as const } },
                ],
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.conversation.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          visitorName: true,
          visitorPhone: true,
          firstQuestion: true,
          messageCount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.conversation.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAiLead(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const existing = await prisma.conversation.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError("AI lead not found.", 404);
    }
    await prisma.conversation.delete({ where: { id } });
    res.status(200).json({
      success: true,
      message: "AI lead deleted successfully.",
      data: { deleted: true },
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================================
// Admin Conversations & Real Analytics (replaces frontend mockData.ts)
// ============================================================================

export async function listAdminConversations(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const statusParam =
      typeof req.query.status === "string" ? req.query.status.toUpperCase() : "";
    const skip = (page - 1) * limit;

    const where =
      statusParam === "ANSWERED" ||
      statusParam === "UNANSWERED" ||
      statusParam === "FLAGGED"
        ? { status: statusParam as "ANSWERED" | "UNANSWERED" | "FLAGGED" }
        : {};

    const [items, total] = await Promise.all([
      prisma.conversation.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          visitorName: true,
          firstQuestion: true,
          language: true,
          status: true,
          feedback: true,
          messageCount: true,
          createdAt: true,
          updatedAt: true,
          messages: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              role: true,
              content: true,
              language: true,
              citations: true,
              feedback: true,
              latencyMs: true,
              promptTokens: true,
              completionTokens: true,
              estimatedCostUsd: true,
              createdAt: true,
            },
          },
        },
      }),
      prisma.conversation.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminAiAnalytics(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [
      totalConversations,
      answeredConversations,
      unansweredConversations,
      languageGroups,
      feedbackUp,
      feedbackDown,
      tokenAgg,
      topQuestions,
    ] = await Promise.all([
      prisma.conversation.count(),
      prisma.conversation.count({ where: { status: "ANSWERED" } }),
      prisma.conversation.count({ where: { status: "UNANSWERED" } }),
      prisma.conversation.groupBy({
        by: ["language"],
        _count: { language: true },
      }),
      prisma.conversationMessage.count({ where: { feedback: "up" } }),
      prisma.conversationMessage.count({ where: { feedback: "down" } }),
      prisma.conversationMessage.aggregate({
        _sum: {
          promptTokens: true,
          completionTokens: true,
          estimatedCostUsd: true,
        },
        _avg: {
          latencyMs: true,
        },
      }),
      prisma.conversation.groupBy({
        by: ["firstQuestion"],
        _count: { firstQuestion: true },
        orderBy: { _count: { firstQuestion: "desc" } },
        take: 10,
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        conversations: {
          total: totalConversations,
          answered: answeredConversations,
          unanswered: unansweredConversations,
        },
        feedback: {
          up: feedbackUp,
          down: feedbackDown,
        },
        languages: languageGroups.map((g) => ({
          language: g.language,
          count: g._count.language,
        })),
        usage: {
          promptTokens: tokenAgg._sum.promptTokens ?? 0,
          completionTokens: tokenAgg._sum.completionTokens ?? 0,
          estimatedCostUsd: Number((tokenAgg._sum.estimatedCostUsd ?? 0).toFixed(6)),
          avgLatencyMs: Math.round(tokenAgg._avg.latencyMs ?? 0),
        },
        topQuestions: topQuestions.map((q) => ({
          question: q.firstQuestion,
          count: q._count.firstQuestion,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}
