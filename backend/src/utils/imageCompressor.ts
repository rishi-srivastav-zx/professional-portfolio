import sharp, { type Metadata, type OutputInfo, type Sharp } from "sharp";
import { AppError } from "./appError.js";

export type SupportedImageFormat = "jpeg" | "png" | "webp" | "avif";

export type ImageCompressionPresetName =
  | "blogFeatured"
  | "blogContent"
  | "profile"
  | "projectThumbnail"
  | "default";

export interface ImageCompressionOptions {
  /** Compression quality (1–100). Defaults to 82. */
  quality?: number;
  /** Maximum output width in pixels. Defaults to 1600. */
  maxWidth?: number;
  /** Maximum output height in pixels. Defaults to 1600. */
  maxHeight?: number;
  /** Target format, or "original" to keep detected format. Defaults to "webp". */
  outputFormat?: SupportedImageFormat | "original";
  /** Toggle compression on/off. Defaults to true. */
  compressionEnabled?: boolean;
  /** Preserve aspect ratio while fitting within maxWidth x maxHeight. Defaults to true. */
  preserveAspectRatio?: boolean;
  /** Maximum allowed input pixels to guard against decompression bombs. Defaults to 40 MP. */
  maxInputPixels?: number;
}

export interface ImageCompressionResult {
  buffer: Buffer;
  originalSize: number;
  compressedSize: number;
  originalWidth: number;
  originalHeight: number;
  width: number;
  height: number;
  format: SupportedImageFormat;
  extension: string;
  mimeType: string;
  compressionPercent: number;
  keptOriginal: boolean;
}

export const IMAGE_COMPRESSION_PRESETS: Record<
  ImageCompressionPresetName,
  Required<Omit<ImageCompressionOptions, "maxInputPixels">>
> = {
  blogFeatured: {
    quality: 82,
    maxWidth: 1600,
    maxHeight: 900,
    outputFormat: "webp",
    compressionEnabled: true,
    preserveAspectRatio: true,
  },
  blogContent: {
    quality: 80,
    maxWidth: 1280,
    maxHeight: 1280,
    outputFormat: "webp",
    compressionEnabled: true,
    preserveAspectRatio: true,
  },
  profile: {
    quality: 82,
    maxWidth: 600,
    maxHeight: 600,
    outputFormat: "webp",
    compressionEnabled: true,
    preserveAspectRatio: true,
  },
  projectThumbnail: {
    quality: 82,
    maxWidth: 1200,
    maxHeight: 800,
    outputFormat: "webp",
    compressionEnabled: true,
    preserveAspectRatio: true,
  },
  default: {
    quality: 82,
    maxWidth: 1600,
    maxHeight: 1600,
    outputFormat: "webp",
    compressionEnabled: true,
    preserveAspectRatio: true,
  },
};

const MAX_DEFAULT_INPUT_PIXELS = 40_000_000; // 40 MP decompression-bomb guard
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB hard safety ceiling before decoding

const FORMAT_INFO: Record<SupportedImageFormat, { mimeType: string; extension: string }> = {
  jpeg: { mimeType: "image/jpeg", extension: "jpg" },
  png: { mimeType: "image/png", extension: "png" },
  webp: { mimeType: "image/webp", extension: "webp" },
  avif: { mimeType: "image/avif", extension: "avif" },
};

function normalizeDetectedFormat(rawFormat?: string): SupportedImageFormat | null {
  switch (rawFormat) {
    case "jpeg":
    case "jpg":
      return "jpeg";
    case "png":
      return "png";
    case "webp":
      return "webp";
    case "avif":
    case "heif":
      return "avif";
    default:
      return null;
  }
}

function clampQuality(quality: number): number {
  return Math.max(1, Math.min(100, Math.round(quality)));
}

function applyFormatEncoder(
  pipeline: Sharp,
  format: SupportedImageFormat,
  quality: number,
): Sharp {
  switch (format) {
    case "jpeg":
      return pipeline.jpeg({
        quality,
        mozjpeg: true,
        progressive: true,
      });
    case "png":
      return pipeline.png({
        quality,
        compressionLevel: 9,
        palette: true,
      });
    case "webp":
      return pipeline.webp({
        quality,
        effort: 4,
      });
    case "avif":
      return pipeline.avif({
        quality: Math.max(1, Math.min(90, quality - 10)),
        effort: 4,
      });
  }
}

/**
 * Centralized, reusable server-side image compression utility powered by Sharp.
 *
 * Security & correctness guarantees:
 * - Detects real image format via Sharp metadata (never trusts file extensions or client MIME types)
 * - Guards against decompression bombs via `limitInputPixels`
 * - Applies EXIF orientation via `.rotate()` and strips unnecessary metadata automatically
 * - Prevents image upscaling (`withoutEnlargement: true`)
 * - Preserves alpha transparency (never converts transparent images to JPEG)
 * - Retains original buffer if re-encoding produces a larger file and dimensions fit
 */
export async function compressImage(
  inputBuffer: Buffer,
  options: ImageCompressionOptions | ImageCompressionPresetName = "default",
): Promise<ImageCompressionResult> {
  if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length === 0) {
    throw new AppError("Image buffer is empty or invalid.", 400);
  }
  if (inputBuffer.length > MAX_INPUT_BYTES) {
    throw new AppError("Image file exceeds the maximum allowed size (10 MB).", 400);
  }

  const resolved: Required<ImageCompressionOptions> =
    typeof options === "string"
      ? { ...IMAGE_COMPRESSION_PRESETS[options], maxInputPixels: MAX_DEFAULT_INPUT_PIXELS }
      : {
          ...IMAGE_COMPRESSION_PRESETS.default,
          maxInputPixels: MAX_DEFAULT_INPUT_PIXELS,
          ...options,
        };

  const originalSize = inputBuffer.length;

  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer, {
      failOn: "error",
      limitInputPixels: resolved.maxInputPixels,
    }).metadata();
  } catch {
    throw new AppError(
      "Invalid, corrupted, or oversized image file.",
      400,
    );
  }

  const detectedFormat = normalizeDetectedFormat(metadata.format);
  if (!detectedFormat) {
    throw new AppError(
      `Unsupported image format "${metadata.format ?? "unknown"}". Supported formats: JPEG, PNG, WebP, AVIF.`,
      400,
    );
  }

  const originalWidth = metadata.width ?? 0;
  const originalHeight = metadata.height ?? 0;
  if (originalWidth <= 0 || originalHeight <= 0) {
    throw new AppError("Could not determine image dimensions.", 400);
  }

  const totalPixels = originalWidth * originalHeight;
  if (totalPixels > resolved.maxInputPixels) {
    throw new AppError(
      `Image resolution (${originalWidth}x${originalHeight}) exceeds the maximum allowed pixel limit.`,
      400,
    );
  }

  const needsResize =
    originalWidth > resolved.maxWidth || originalHeight > resolved.maxHeight;

  // If compression disabled, return validated original buffer untouched
  if (!resolved.compressionEnabled) {
    const info = FORMAT_INFO[detectedFormat];
    return {
      buffer: inputBuffer,
      originalSize,
      compressedSize: originalSize,
      originalWidth,
      originalHeight,
      width: originalWidth,
      height: originalHeight,
      format: detectedFormat,
      extension: info.extension,
      mimeType: info.mimeType,
      compressionPercent: 0,
      keptOriginal: true,
    };
  }

  // Decide output format (preserve transparency: never flatten alpha into JPEG)
  let targetFormat: SupportedImageFormat =
    resolved.outputFormat === "original" ? detectedFormat : resolved.outputFormat;
  if (metadata.hasAlpha && targetFormat === "jpeg") {
    targetFormat = "webp";
  }

  const quality = clampQuality(resolved.quality);

  let pipeline = sharp(inputBuffer, {
    failOn: "error",
    limitInputPixels: resolved.maxInputPixels,
  }).rotate(); // auto-orient from EXIF before stripping metadata

  if (needsResize) {
    pipeline = pipeline.resize({
      width: resolved.maxWidth,
      height: resolved.maxHeight,
      fit: resolved.preserveAspectRatio ? "inside" : "cover",
      withoutEnlargement: true,
    });
  }

  pipeline = applyFormatEncoder(pipeline, targetFormat, quality);

  let outputBuffer: Buffer;
  let outputInfo: OutputInfo;
  try {
    const encoded = await pipeline.toBuffer({ resolveWithObject: true });
    outputBuffer = encoded.data;
    outputInfo = encoded.info;
  } catch {
    throw new AppError("Image compression failed due to malformed image data.", 400);
  }

  // Retain the smaller valid representation if compression grew the file
  // (only when no resize was required and caller allowed original format or formats match)
  const canKeepOriginal =
    !needsResize &&
    (resolved.outputFormat === "original" || targetFormat === detectedFormat);

  if (canKeepOriginal && outputBuffer.length >= originalSize) {
    const info = FORMAT_INFO[detectedFormat];
    return {
      buffer: inputBuffer,
      originalSize,
      compressedSize: originalSize,
      originalWidth,
      originalHeight,
      width: originalWidth,
      height: originalHeight,
      format: detectedFormat,
      extension: info.extension,
      mimeType: info.mimeType,
      compressionPercent: 0,
      keptOriginal: true,
    };
  }

  const info = FORMAT_INFO[targetFormat];
  const savedBytes = originalSize - outputBuffer.length;
  const compressionPercent =
    originalSize > 0 ? Number(((savedBytes / originalSize) * 100).toFixed(1)) : 0;

  return {
    buffer: outputBuffer,
    originalSize,
    compressedSize: outputBuffer.length,
    originalWidth,
    originalHeight,
    width: outputInfo.width,
    height: outputInfo.height,
    format: targetFormat,
    extension: info.extension,
    mimeType: info.mimeType,
    compressionPercent,
    keptOriginal: false,
  };
}
