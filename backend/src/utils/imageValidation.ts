export type DetectedImageFormat = "jpeg" | "png" | "gif" | "webp" | "avif";

export interface ImageValidationResult {
  valid: boolean;
  format?: DetectedImageFormat;
  mimeType?: string;
  extension?: string;
  error?: string;
}

const MIME_MAP: Record<DetectedImageFormat, { mimeType: string; extension: string }> = {
  jpeg: { mimeType: "image/jpeg", extension: "jpg" },
  png: { mimeType: "image/png", extension: "png" },
  gif: { mimeType: "image/gif", extension: "gif" },
  webp: { mimeType: "image/webp", extension: "webp" },
  avif: { mimeType: "image/avif", extension: "avif" },
};

/**
 * Validates actual image magic bytes rather than trusting client-supplied
 * file extensions or Content-Type headers.
 */
export function detectImageMagicBytes(buffer: Buffer): DetectedImageFormat | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return "gif";
  }

  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "webp";
  }

  // AVIF: ....ftypavif / ftypavis
  const ftyp = buffer.subarray(4, 12).toString("ascii");
  if (ftyp === "ftypavif" || ftyp === "ftypavis") {
    return "avif";
  }

  return null;
}

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageBuffer(buffer: Buffer): ImageValidationResult {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Image file is empty." };
  }
  if (buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
    return { valid: false, error: "Image exceeds maximum allowed size of 5 MB." };
  }
  const format = detectImageMagicBytes(buffer);
  if (!format) {
    return {
      valid: false,
      error: "Invalid image content. Only real JPEG, PNG, GIF, or WebP images are permitted.",
    };
  }
  return {
    valid: true,
    format,
    ...MIME_MAP[format],
  };
}
