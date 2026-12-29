import crypto from "node:crypto";
import path from "node:path";
import type { AiDocumentType } from "@prisma/client";
import { env } from "../config/env.js";

export interface DocumentValidationSuccess {
  valid: true;
  fileType: AiDocumentType;
  mimeType: string;
  extension: string;
  sanitizedOriginalName: string;
  internalFileName: string;
  checksum: string;
  sizeBytes: number;
}

export interface DocumentValidationFailure {
  valid: false;
  error: string;
}

export type DocumentValidationResult =
  | DocumentValidationSuccess
  | DocumentValidationFailure;

const PDF_SIGNATURE = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
const ZIP_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // PK\x03\x04
const DOCX_CONTENT_TYPES_MARKER = Buffer.from("[Content_Types].xml", "ascii");
const DOCX_WORD_MARKER = Buffer.from("word/", "ascii");

const ALLOWED_EXTENSIONS: Record<string, { fileType: AiDocumentType; mimeTypes: string[]; canonicalMime: string }> = {
  ".pdf": {
    fileType: "PDF",
    mimeTypes: ["application/pdf", "application/x-pdf"],
    canonicalMime: "application/pdf",
  },
  ".docx": {
    fileType: "DOCX",
    mimeTypes: [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/octet-stream",
      "application/zip",
    ],
    canonicalMime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
};

/**
 * Strips directory components, control chars, and unsafe characters from client filenames
 * to prevent path traversal and log/header injection.
 */
export function sanitizeOriginalFileName(rawName: string): string {
  const baseName = path.basename(rawName.replace(/\\/g, "/")).trim();
  const cleaned = baseName
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, "_")
    .replace(/\s+/g, " ")
    .replace(/^\.+/, "")
    .trim();

  if (!cleaned) {
    return "document";
  }

  return cleaned.length > 180 ? cleaned.slice(cleaned.length - 180) : cleaned;
}

export function generateInternalFileName(extension: string): string {
  const safeExt = extension.startsWith(".") ? extension.toLowerCase() : `.${extension.toLowerCase()}`;
  return `doc_${Date.now()}_${crypto.randomBytes(12).toString("hex")}${safeExt}`;
}

export function computeSha256(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export function detectDocumentMagicType(buffer: Buffer): AiDocumentType | null {
  if (buffer.length < 8) {
    return null;
  }

  // PDF files start with %PDF- (allow up to 1024-byte preamble per PDF spec)
  const pdfHeaderWindow = buffer.subarray(0, Math.min(buffer.length, 1024));
  if (pdfHeaderWindow.indexOf(PDF_SIGNATURE) !== -1) {
    return "PDF";
  }

  // DOCX files are ZIP archives containing [Content_Types].xml and word/*
  if (
    buffer.subarray(0, 4).equals(ZIP_SIGNATURE) &&
    buffer.includes(DOCX_CONTENT_TYPES_MARKER) &&
    buffer.includes(DOCX_WORD_MARKER)
  ) {
    return "DOCX";
  }

  return null;
}

/**
 * Validates uploaded PDF/DOCX buffers strictly by size, extension, declared MIME type,
 * and actual magic bytes/container structure. Never trusts client metadata alone.
 */
export function validateDocumentUpload(params: {
  buffer: Buffer;
  originalName: string;
  declaredMimeType?: string;
  maxBytes?: number;
}): DocumentValidationResult {
  const { buffer, originalName, declaredMimeType } = params;
  const maxBytes = params.maxBytes ?? env.AI_MAX_UPLOAD_BYTES;

  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Uploaded document is empty." };
  }

  if (buffer.length > maxBytes) {
    const limitMb = (maxBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "");
    return {
      valid: false,
      error: `Document exceeds the maximum allowed size of ${limitMb} MB.`,
    };
  }

  const sanitizedOriginalName = sanitizeOriginalFileName(originalName);
  const ext = path.extname(sanitizedOriginalName).toLowerCase();
  const extSpec = ALLOWED_EXTENSIONS[ext];

  if (!extSpec) {
    return {
      valid: false,
      error: "Unsupported file format. Only PDF (.pdf) and Word (.docx) documents are allowed.",
    };
  }

  const normalizedMime = declaredMimeType?.trim().toLowerCase();
  if (normalizedMime && !extSpec.mimeTypes.includes(normalizedMime)) {
    return {
      valid: false,
      error: `Declared MIME type '${normalizedMime}' does not match ${ext} document format.`,
    };
  }

  const detectedType = detectDocumentMagicType(buffer);
  if (!detectedType) {
    return {
      valid: false,
      error: "Invalid or corrupted document signature. File content does not match a valid PDF or DOCX.",
    };
  }

  if (detectedType !== extSpec.fileType) {
    return {
      valid: false,
      error: `File extension (${ext}) does not match detected file content (${detectedType}).`,
    };
  }

  return {
    valid: true,
    fileType: detectedType,
    mimeType: extSpec.canonicalMime,
    extension: ext,
    sanitizedOriginalName,
    internalFileName: generateInternalFileName(ext),
    checksum: computeSha256(buffer),
    sizeBytes: buffer.length,
  };
}
