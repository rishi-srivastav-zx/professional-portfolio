import type { Request, Response } from "express";
import { env } from "../config/env.js";
import {
  getImageKitAuthParameters,
  isImageKitConfigured,
  listImageKitAssets,
  safeDeleteImageKitAsset,
  uploadImageToImageKit,
} from "../services/imagekit.service.js";
import {
  IMAGE_COMPRESSION_PRESETS,
  type ImageCompressionPresetName,
} from "../utils/imageCompressor.js";
import { AppError } from "../utils/appError.js";

export async function listMedia(req: Request, res: Response): Promise<void> {
  const rawLimit = Number(req.query.limit ?? 100);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(200, Math.max(1, Math.floor(rawLimit)))
    : 100;
  const assets = await listImageKitAssets(limit);
  res.status(200).json({
    success: true,
    configured: isImageKitConfigured(),
    items: assets,
  });
}

export async function getMediaAuth(_req: Request, res: Response): Promise<void> {
  if (!isImageKitConfigured()) {
    res.status(503).json({
      success: false,
      message: "ImageKit is not configured on the server.",
    });
    return;
  }
  const auth = getImageKitAuthParameters();
  res.status(200).json({
    success: true,
    data: {
      ...auth,
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
    },
  });
}

export async function uploadMedia(req: Request, res: Response): Promise<void> {
  const file = req.file;
  if (!file) {
    throw new AppError("Please attach an image file under the 'file' field.", 400);
  }
  const rawFolder = typeof req.body?.folder === "string" ? req.body.folder.trim() : "";
  const safeFolder =
    rawFolder && /^\/[a-zA-Z0-9/_-]+$/.test(rawFolder)
      ? rawFolder
      : "/portfolio/blogs";

  const rawPreset = typeof req.body?.preset === "string" ? req.body.preset.trim() : "";
  const preset: ImageCompressionPresetName =
    rawPreset in IMAGE_COMPRESSION_PRESETS
      ? (rawPreset as ImageCompressionPresetName)
      : "blogFeatured";

  const uploaded = await uploadImageToImageKit(
    file.buffer,
    file.originalname,
    safeFolder,
    preset,
  );
  res.status(201).json({
    success: true,
    data: uploaded,
  });
}

export async function deleteMedia(req: Request, res: Response): Promise<void> {
  const raw = req.params.fileId;
  const fileId = Array.isArray(raw) ? raw[0] : raw;
  if (!fileId) {
    throw new AppError("ImageKit fileId is required.", 400);
  }

  const outcome = await safeDeleteImageKitAsset(fileId, { strict: true });
  if (outcome.skippedReason === "still-referenced") {
    res.status(409).json({
      success: false,
      message: "Image is still referenced by existing content and cannot be deleted.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    deleted: outcome.deleted,
  });
}
