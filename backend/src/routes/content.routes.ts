import express, { Router, type Request } from "express";
import multer, { type FileFilterCallback } from "multer";
import {
  bulkDeleteContent,
  bulkStatusContent,
  commitBulkImport,
  createContent,
  deleteContent,
  downloadTemplate,
  getContent,
  getPublicContentBySlug,
  listContent,
  listPublicContent,
  previewBulkImport,
  publishContent,
  queueContent,
  updateContent,
} from "../controllers/content.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { verifyCsrfToken } from "../middlewares/csrf.middleware.js";
import {
  bulkImportRateLimiter,
  contentWriteRateLimiter,
  deleteRateLimiter,
  searchRateLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";
import { AppError } from "../utils/appError.js";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
    const lower = file.originalname.toLowerCase();
    const okExt = lower.endsWith(".csv") || lower.endsWith(".xlsx");
    if (!okExt) {
      cb(new AppError("Only .csv and .xlsx files are allowed.", 400));
      return;
    }
    cb(null, true);
  },
});

export const contentRouter = Router();

// Allow larger rich-text HTML payloads strictly for content endpoints
contentRouter.use(express.json({ limit: "2mb" }));

// Public read endpoints (LIVE content only)
contentRouter.get("/public", searchRateLimiter, listPublicContent);
contentRouter.get("/public/:slug", getPublicContentBySlug);

// Protected admin endpoints
contentRouter.use(authenticate, requireAdmin);

contentRouter.get("/template", downloadTemplate);
contentRouter.post(
  "/bulk-import/preview",
  verifyCsrfToken,
  bulkImportRateLimiter,
  upload.single("file"),
  previewBulkImport,
);
contentRouter.post(
  "/bulk-import/commit",
  verifyCsrfToken,
  bulkImportRateLimiter,
  commitBulkImport,
);
contentRouter.post("/bulk-delete", verifyCsrfToken, deleteRateLimiter, bulkDeleteContent);
contentRouter.post("/bulk-status", verifyCsrfToken, contentWriteRateLimiter, bulkStatusContent);

contentRouter.get("/", searchRateLimiter, listContent);
contentRouter.post("/", verifyCsrfToken, contentWriteRateLimiter, createContent);
contentRouter.get("/:id", getContent);
contentRouter.patch("/:id", verifyCsrfToken, contentWriteRateLimiter, updateContent);
contentRouter.post("/:id/publish", verifyCsrfToken, contentWriteRateLimiter, publishContent);
contentRouter.post("/:id/queue", verifyCsrfToken, contentWriteRateLimiter, queueContent);
contentRouter.delete("/:id", verifyCsrfToken, deleteRateLimiter, deleteContent);
