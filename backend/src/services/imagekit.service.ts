import ImageKit from "imagekit";
import { env } from "../config/env.js";
import { prisma } from "../config/database.js";
import { AppError } from "../utils/appError.js";
import {
  compressImage,
  type ImageCompressionOptions,
  type ImageCompressionPresetName,
} from "../utils/imageCompressor.js";
import { validateImageBuffer } from "../utils/imageValidation.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";

let cachedClient: ImageKit | null = null;

export function isImageKitConfigured(): boolean {
  return Boolean(
    env.IMAGEKIT_PUBLIC_KEY &&
      env.IMAGEKIT_PRIVATE_KEY &&
      env.IMAGEKIT_URL_ENDPOINT,
  );
}

function getClient(): ImageKit {
  if (!isImageKitConfigured()) {
    throw new AppError(
      "ImageKit is not configured on the server. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT.",
      503,
    );
  }
  if (!cachedClient) {
    cachedClient = new ImageKit({
      publicKey: env.IMAGEKIT_PUBLIC_KEY!,
      privateKey: env.IMAGEKIT_PRIVATE_KEY!,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT!,
    });
  }
  return cachedClient;
}

export interface UploadedImageMetadata {
  fileId: string;
  url: string;
  name: string;
  size: number;
  width: number;
  height: number;
  thumbnailUrl: string;
  compression: {
    originalSize: number;
    compressedSize: number;
    originalWidth: number;
    originalHeight: number;
    format: string;
    mimeType: string;
    compressionPercent: number;
    keptOriginal: boolean;
  };
}

export async function uploadImageToImageKit(
  buffer: Buffer,
  originalName: string,
  folder = "/portfolio/blogs",
  compression: ImageCompressionOptions | ImageCompressionPresetName = "blogFeatured",
): Promise<UploadedImageMetadata> {
  const check = validateImageBuffer(buffer);
  if (!check.valid) {
    throw new AppError(check.error || "Invalid image file.", 400);
  }

  // Compress & optimize image server-side with Sharp before uploading to ImageKit.
  // GIFs skip re-encoding to preserve animation frames.
  let uploadBuffer = buffer;
  let ext = check.extension ?? "jpg";
  let compressionMeta: UploadedImageMetadata["compression"] = {
    originalSize: buffer.length,
    compressedSize: buffer.length,
    originalWidth: 0,
    originalHeight: 0,
    format: check.format ?? "unknown",
    mimeType: check.mimeType ?? "application/octet-stream",
    compressionPercent: 0,
    keptOriginal: true,
  };

  if (check.format !== "gif") {
    const compressed = await compressImage(buffer, compression);
    uploadBuffer = compressed.buffer;
    ext = compressed.extension;
    compressionMeta = {
      originalSize: compressed.originalSize,
      compressedSize: compressed.compressedSize,
      originalWidth: compressed.originalWidth,
      originalHeight: compressed.originalHeight,
      format: compressed.format,
      mimeType: compressed.mimeType,
      compressionPercent: compressed.compressionPercent,
      keptOriginal: compressed.keptOriginal,
    };
  }

  const client = getClient();
  const safeBase =
    originalName
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .slice(0, 60) || "image";
  const fileName = `${safeBase}-${Date.now()}.${ext}`;

  const response = await client.upload({
    file: uploadBuffer,
    fileName,
    folder,
    useUniqueFileName: true,
  });

  return {
    fileId: response.fileId,
    url: response.url,
    name: response.name,
    size: response.size,
    width: response.width,
    height: response.height,
    thumbnailUrl: response.thumbnailUrl,
    compression: compressionMeta,
  };
}

export function getImageKitAuthParameters() {
  const client = getClient();
  return client.getAuthenticationParameters();
}

export interface ListedMediaAsset {
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  size: number;
  width: number;
  height: number;
  fileType: string;
  filePath: string;
  createdAt: string;
}

export async function listImageKitAssets(limit = 100): Promise<ListedMediaAsset[]> {
  if (!isImageKitConfigured()) {
    return [];
  }
  try {
    const client = getClient();
    const files = await client.listFiles({
      type: "file",
      limit: Math.min(200, Math.max(1, limit)),
      sort: "DESC_CREATED",
    });

    return files
      .filter((item): item is Extract<typeof item, { fileId: string; url: string }> => {
        return "fileId" in item && "url" in item;
      })
      .map((item) => ({
        fileId: item.fileId,
        name: item.name,
        url: item.url,
        thumbnailUrl: item.thumbnail ?? item.url,
        size: item.size,
        width: item.width ?? 0,
        height: item.height ?? 0,
        fileType: item.fileType,
        filePath: item.filePath,
        createdAt: item.createdAt,
      }));
  } catch (error) {
    logger.error(
      `Failed to list ImageKit assets: ${sanitizeErrorMessage(error)}`,
    );
    throw new AppError("Failed to load images from ImageKit.", 502);
  }
}

/**
 * Safely deletes an ImageKit file ONLY if no ContentItem in PostgreSQL
 * still references that fileId. Never throws during background cleanup so
 * successful DB mutations are never rolled back by external CDN errors.
 */
export async function safeDeleteImageKitAsset(
  fileId: string | null | undefined,
  options?: { excludeContentId?: string; strict?: boolean },
): Promise<{ deleted: boolean; skippedReason?: string }> {
  if (!fileId) {
    return { deleted: false, skippedReason: "no-file-id" };
  }

  const refCount = await prisma.contentItem.count({
    where: {
      featuredImageFileId: fileId,
      ...(options?.excludeContentId ? { id: { not: options.excludeContentId } } : {}),
    },
  });

  if (refCount > 0) {
    return { deleted: false, skippedReason: "still-referenced" };
  }

  if (!isImageKitConfigured()) {
    if (options?.strict) {
      throw new AppError("ImageKit is not configured on the server.", 503);
    }
    return { deleted: false, skippedReason: "not-configured" };
  }

  try {
    const client = getClient();
    await client.deleteFile(fileId);
    return { deleted: true };
  } catch (error) {
    logger.error(
      `ImageKit asset cleanup failed for fileId=${fileId}: ${sanitizeErrorMessage(error)}`,
    );
    if (options?.strict) {
      throw new AppError("Failed to delete image from ImageKit.", 502);
    }
    return { deleted: false, skippedReason: "delete-error" };
  }
}
