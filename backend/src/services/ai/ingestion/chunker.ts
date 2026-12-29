import crypto from "node:crypto";
import type { ChunkingOptions, DocumentChunkItem, ExtractedSection } from "../types.js";

/**
 * Deterministic character-based token estimator.
 * Approximation: ~4 characters per token for English/Latin text (slightly conservative).
 * Limitation: Devanagari Hindi scripts may produce higher real token counts per character;
 * provider usage metadata should always be preferred for billing/metering.
 */
export function estimateTokenCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function cleanChunkText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoSentences(paragraph: string): string[] {
  // Splits on sentence boundaries (., !, ?, Devanagari danda ।) followed by whitespace
  const parts = paragraph
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [paragraph];
}

function splitLongUnitByChars(unit: string, maxChars: number): string[] {
  if (unit.length <= maxChars) return [unit];
  const slices: string[] = [];
  let cursor = 0;

  while (cursor < unit.length) {
    let end = Math.min(unit.length, cursor + maxChars);
    if (end < unit.length) {
      const lastSpace = unit.lastIndexOf(" ", end);
      if (lastSpace > cursor + Math.floor(maxChars * 0.5)) {
        end = lastSpace;
      }
    }
    const piece = unit.slice(cursor, end).trim();
    if (piece) slices.push(piece);
    if (end <= cursor) break;
    cursor = end;
  }

  return slices;
}

function buildOverlapTail(text: string, overlapChars: number): string {
  if (overlapChars <= 0 || text.length === 0) return "";
  if (text.length <= overlapChars) return text.trim();

  const tail = text.slice(text.length - overlapChars);
  // Prefer starting overlap at a clean word or sentence boundary
  const sentenceBreak = tail.search(/[.!?।]\s+/);
  if (sentenceBreak !== -1 && sentenceBreak < tail.length - 16) {
    return tail.slice(sentenceBreak + 2).trim();
  }
  const firstSpace = tail.indexOf(" ");
  if (firstSpace !== -1 && firstSpace < tail.length - 12) {
    return tail.slice(firstSpace + 1).trim();
  }
  return tail.trim();
}

function splitSectionText(
  text: string,
  maxChars: number,
  overlapChars: number,
): string[] {
  const cleaned = cleanChunkText(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const units: string[] = [];
  for (const para of paragraphs) {
    if (para.length <= maxChars) {
      units.push(para);
    } else {
      const sentences = splitIntoSentences(para);
      for (const sentence of sentences) {
        if (sentence.length <= maxChars) {
          units.push(sentence);
        } else {
          units.push(...splitLongUnitByChars(sentence, maxChars));
        }
      }
    }
  }

  const chunks: string[] = [];
  let current = "";

  for (const unit of units) {
    const separator = current ? "\n\n" : "";
    const candidate = `${current}${separator}${unit}`;

    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      chunks.push(current.trim());
      const overlap = buildOverlapTail(current, overlapChars);
      const withOverlap = overlap ? `${overlap}\n\n${unit}` : unit;
      if (withOverlap.length <= maxChars) {
        current = withOverlap;
      } else {
        // Overlap + unit still exceeds maxChars; keep unit clean without overflowing target
        current = unit;
      }
    } else {
      chunks.push(unit.trim());
      current = "";
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

/**
 * Splits extracted document sections into ordered, overlapping, deduplicated chunks
 * while preserving page numbers, heading context, and source metadata.
 */
export function chunkDocumentSections(
  sections: ExtractedSection[],
  options: ChunkingOptions = {},
): DocumentChunkItem[] {
  const chunkSizeTokens = Math.max(50, Math.min(2000, options.chunkSize ?? 500));
  const rawOverlap = Math.max(0, options.chunkOverlap ?? 80);
  const overlapTokens = Math.min(rawOverlap, Math.floor(chunkSizeTokens * 0.4));

  const maxChars = chunkSizeTokens * 4;
  const overlapChars = overlapTokens * 4;

  const seenHashes = new Set<string>();
  const result: DocumentChunkItem[] = [];

  for (const section of sections) {
    const cleaned = cleanChunkText(section.text);
    if (!cleaned) continue;

    const pieces = splitSectionText(cleaned, maxChars, overlapChars);
    for (const piece of pieces) {
      const normalizedPiece = cleanChunkText(piece);
      if (!normalizedPiece) continue;

      const withHeading =
        section.heading &&
        !normalizedPiece.toLowerCase().startsWith(section.heading.toLowerCase())
          ? `${section.heading}\n\n${normalizedPiece}`
          : normalizedPiece;

      const fingerprint = crypto
        .createHash("sha256")
        .update(withHeading.toLowerCase().replace(/\s+/g, " "))
        .digest("hex");

      if (seenHashes.has(fingerprint)) {
        continue;
      }
      seenHashes.add(fingerprint);

      result.push({
        chunkIndex: result.length,
        content: withHeading,
        tokenCount: estimateTokenCount(withHeading),
        metadata: {
          ...options.baseMetadata,
          sectionIndex: section.index,
          ...(section.pageNumber !== undefined ? { pageNumber: section.pageNumber } : {}),
          ...(section.heading ? { heading: section.heading } : {}),
        },
      });
    }
  }

  return result;
}
