import type { Request, Response } from "express";
import {
  bulkDeleteContentItems,
  bulkImportContentRows,
  bulkUpdateContentStatus,
  createContentItem,
  deleteContentItem,
  getAllExistingSlugs,
  getContentById,
  getPublicLiveBySlug,
  getPublicLiveContent,
  listContentItems,
  moveContentToQueue,
  publishContentItem,
  updateContentItem,
} from "../services/content.service.js";
import { AppError } from "../utils/appError.js";
import {
  generateCsvTemplate,
  generateExcelTemplate,
  parseAndValidateSpreadsheet,
} from "../utils/contentSpreadsheet.js";
import {
  bulkCommitSchema,
  bulkIdsSchema,
  bulkStatusSchema,
  createContentSchema,
  listContentQuerySchema,
  updateContentSchema,
} from "../validators/content.validator.js";

function extractId(req: Request): string {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!id || typeof id !== "string") {
    throw new AppError("Content item ID is required.", 400);
  }
  return id;
}

export async function listContent(req: Request, res: Response): Promise<void> {
  const query = listContentQuerySchema.parse(req.query);
  const result = await listContentItems(query);
  res.status(200).json({ success: true, ...result });
}

export async function getContent(req: Request, res: Response): Promise<void> {
  const item = await getContentById(extractId(req));
  res.status(200).json({ success: true, data: item });
}

export async function listPublicContent(req: Request, res: Response): Promise<void> {
  const limit = Number(req.query.limit ?? 50);
  const items = await getPublicLiveContent(Number.isFinite(limit) ? limit : 50);
  res.status(200).json({ success: true, items });
}

export async function getPublicContentBySlug(req: Request, res: Response): Promise<void> {
  const raw = req.params.slug;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  if (!slug) {
    throw new AppError("Article slug is required.", 400);
  }
  const item = await getPublicLiveBySlug(slug);
  res.status(200).json({ success: true, data: item });
}

export async function createContent(req: Request, res: Response): Promise<void> {
  const input = createContentSchema.parse(req.body);
  const item = await createContentItem(input, req.user?.id);
  res.status(201).json({ success: true, data: item });
}

export async function updateContent(req: Request, res: Response): Promise<void> {
  const input = updateContentSchema.parse(req.body);
  const item = await updateContentItem(extractId(req), input);
  res.status(200).json({ success: true, data: item });
}

export async function publishContent(req: Request, res: Response): Promise<void> {
  const item = await publishContentItem(extractId(req));
  res.status(200).json({ success: true, data: item });
}

export async function queueContent(req: Request, res: Response): Promise<void> {
  const item = await moveContentToQueue(extractId(req));
  res.status(200).json({ success: true, data: item });
}

export async function deleteContent(req: Request, res: Response): Promise<void> {
  await deleteContentItem(extractId(req));
  res.status(200).json({ success: true, message: "Content item deleted." });
}

export async function bulkDeleteContent(req: Request, res: Response): Promise<void> {
  const { ids } = bulkIdsSchema.parse(req.body);
  const deletedCount = await bulkDeleteContentItems(ids);
  res.status(200).json({ success: true, deletedCount });
}

export async function bulkStatusContent(req: Request, res: Response): Promise<void> {
  const { ids, status } = bulkStatusSchema.parse(req.body);
  const updatedCount = await bulkUpdateContentStatus(ids, status);
  res.status(200).json({ success: true, updatedCount });
}

export async function downloadTemplate(req: Request, res: Response): Promise<void> {
  const format = String(req.query.format ?? "xlsx").toLowerCase();

  if (format === "csv") {
    const csv = await generateCsvTemplate();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="content-queue-template.csv"');
    res.status(200).send(csv);
    return;
  }

  const buffer = await generateExcelTemplate();
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  res.setHeader("Content-Disposition", 'attachment; filename="content-queue-template.xlsx"');
  res.status(200).send(buffer);
}

export async function previewBulkImport(req: Request, res: Response): Promise<void> {
  const file = req.file;
  if (!file) {
    throw new AppError("Please upload a .csv or .xlsx file.", 400);
  }

  const existingSlugs = await getAllExistingSlugs();
  const result = await parseAndValidateSpreadsheet(file.buffer, file.originalname, existingSlugs);
  res.status(200).json({ success: true, ...result });
}

export async function commitBulkImport(req: Request, res: Response): Promise<void> {
  const { rows } = bulkCommitSchema.parse(req.body);
  const result = await bulkImportContentRows(rows, req.user?.id);
  res.status(201).json({ success: true, ...result });
}
