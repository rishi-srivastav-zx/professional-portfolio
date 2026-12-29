import { Router, type Request } from "express";
import multer, { type FileFilterCallback } from "multer";
import { env } from "../config/env.js";
import {
  deleteAiLead,
  deleteDocument,
  deleteKnowledgeSource,
  getAdminAiAnalytics,
  getAiConfig,
  getDocumentDetails,
  getDocumentIngestionStatus,
  getIngestionStats,
  getKnowledgeBaseStats,
  getKnowledgeSourceDetails,
  getKnowledgeSourceStatus,
  listAdminConversations,
  listAiLeads,
  listDocuments,
  listIngestionJobs,
  listKnowledgeSources,
  putAiConfig,
  retryIngestionJob,
  syncAllCmsSources,
  syncSingleKnowledgeSource,
  uploadDocument,
} from "../controllers/ai-admin.controller.js";
import {
  declineConversationLeadPhone,
  deleteConversation,
  getAiAdminMetrics,
  getAiHealth,
  getAiStatus,
  getConversationHistory,
  streamChat,
  submitConversationLeadPhone,
  submitMessageFeedback,
} from "../controllers/ai-chat.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { verifyCsrfToken, verifyOrigin } from "../middlewares/csrf.middleware.js";
import {
  aiChatRateLimiter,
  bulkImportRateLimiter,
  deleteRateLimiter,
  searchRateLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";
import { AppError } from "../utils/appError.js";

const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.AI_MAX_UPLOAD_BYTES, files: 1 },
  fileFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
    const lower = file.originalname.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      cb(new AppError("Only .pdf and .docx documents are supported.", 400));
      return;
    }
    cb(null, true);
  },
});

export const aiRouter = Router();

// Public Step 04C RAG chat & conversation endpoints (rate-limited + origin-checked)
aiRouter.get("/status", getAiStatus);
aiRouter.get("/health", getAiHealth);
aiRouter.post("/chat", verifyOrigin, aiChatRateLimiter, streamChat);
aiRouter.get("/conversations/:id", getConversationHistory);
aiRouter.delete("/conversations/:id", verifyOrigin, deleteConversation);
aiRouter.post(
  "/conversations/:id/lead-phone",
  verifyOrigin,
  aiChatRateLimiter,
  submitConversationLeadPhone,
);
aiRouter.post(
  "/conversations/:id/lead-decline",
  verifyOrigin,
  declineConversationLeadPhone,
);
aiRouter.post("/messages/:id/feedback", verifyOrigin, submitMessageFeedback);

// All Step 04B ingestion & document management endpoints are strictly admin-only
aiRouter.use("/admin", authenticate, requireAdmin);

aiRouter.get("/admin/ingestion/stats", getIngestionStats);
aiRouter.get("/admin/stats", getKnowledgeBaseStats);
aiRouter.get("/admin/metrics", getAiAdminMetrics);
aiRouter.get("/admin/conversations", searchRateLimiter, listAdminConversations);
aiRouter.get("/admin/analytics", getAdminAiAnalytics);
aiRouter.get("/admin/leads", searchRateLimiter, listAiLeads);
aiRouter.delete(
  "/admin/leads/:id",
  verifyCsrfToken,
  deleteRateLimiter,
  deleteAiLead,
);

// Step 04D — Knowledge Sources & CMS Sync (admin-only)
aiRouter.get("/admin/sources", searchRateLimiter, listKnowledgeSources);
aiRouter.post(
  "/admin/sources/sync-cms",
  verifyCsrfToken,
  bulkImportRateLimiter,
  syncAllCmsSources,
);
aiRouter.get("/admin/sources/:id", getKnowledgeSourceDetails);
aiRouter.get("/admin/sources/:id/status", getKnowledgeSourceStatus);
aiRouter.post(
  "/admin/sources/:id/sync",
  verifyCsrfToken,
  bulkImportRateLimiter,
  syncSingleKnowledgeSource,
);
aiRouter.delete(
  "/admin/sources/:id",
  verifyCsrfToken,
  deleteRateLimiter,
  deleteKnowledgeSource,
);

// Step 04D — Ingestion Job History & AI Configuration (admin-only)
aiRouter.get("/admin/jobs", searchRateLimiter, listIngestionJobs);
aiRouter.get("/admin/config", getAiConfig);
aiRouter.put("/admin/config", verifyCsrfToken, putAiConfig);

// Step 04B — Documents & Job Retry (admin-only)
aiRouter.get("/admin/documents", searchRateLimiter, listDocuments);
aiRouter.post(
  "/admin/documents",
  verifyCsrfToken,
  bulkImportRateLimiter,
  documentUpload.single("file"),
  uploadDocument,
);
aiRouter.get("/admin/documents/:id", getDocumentDetails);
aiRouter.get("/admin/documents/:id/status", getDocumentIngestionStatus);
aiRouter.delete(
  "/admin/documents/:id",
  verifyCsrfToken,
  deleteRateLimiter,
  deleteDocument,
);
aiRouter.post(
  "/admin/jobs/:id/retry",
  verifyCsrfToken,
  bulkImportRateLimiter,
  retryIngestionJob,
);
