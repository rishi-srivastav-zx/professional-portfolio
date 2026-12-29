import type { AiDocumentType } from "@prisma/client";
import mammoth from "mammoth";
import { extractText, getDocumentProxy, getMeta } from "unpdf";
import type { DocumentExtractionResult, ExtractedSection } from "../types.js";

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/**
 * Converts mammoth HTML output into structured markdown-like plain text while
 * preserving headings and paragraph/list boundaries.
 */
function htmlToStructuredSections(html: string): {
  text: string;
  sections: ExtractedSection[];
} {
  const tokenRegex = /<(h[1-6]|p|li|tr)[^>]*>([\s\S]*?)<\/\1>/gi;
  const sections: ExtractedSection[] = [];
  let currentHeading: string | undefined;
  let sectionIndex = 0;
  let buffer: string[] = [];

  const flush = () => {
    const joined = normalizeExtractedText(buffer.join("\n"));
    if (!joined) {
      buffer = [];
      return;
    }
    sections.push({
      index: sectionIndex++,
      heading: currentHeading,
      text: joined,
    });
    buffer = [];
  };

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const innerText = normalizeExtractedText(
      decodeHtmlEntities(match[2].replace(/<[^>]+>/g, " ")).replace(/[ \t]{2,}/g, " "),
    );
    if (!innerText) continue;

    if (tag.startsWith("h")) {
      flush();
      currentHeading = innerText;
      buffer.push(innerText);
    } else if (tag === "li") {
      buffer.push(`- ${innerText}`);
    } else {
      buffer.push(innerText);
    }
  }
  flush();

  if (sections.length === 0) {
    const fallback = normalizeExtractedText(
      decodeHtmlEntities(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ")),
    );
    if (fallback) {
      sections.push({ index: 0, text: fallback });
    }
  }

  return {
    text: sections.map((s) => s.text).join("\n\n").trim(),
    sections,
  };
}

export async function extractPdfDocument(buffer: Buffer): Promise<DocumentExtractionResult> {
  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    try {
      const { totalPages, text: pageTexts } = await extractText(pdf, { mergePages: false });
      const meta = await getMeta(pdf).catch(() => null);

      const sections: ExtractedSection[] = [];
      pageTexts.forEach((rawPage, idx) => {
        const cleaned = normalizeExtractedText(rawPage);
        if (cleaned.length > 0) {
          sections.push({
            index: sections.length,
            pageNumber: idx + 1,
            text: cleaned,
          });
        }
      });

      const combinedText = sections.map((s) => s.text).join("\n\n").trim();

      if (!combinedText) {
        return {
          status: "failed",
          fileType: "PDF",
          text: "",
          pageCount: totalPages,
          sections: [],
          metadata: {
            totalPages,
            isLikelyScanned: totalPages > 0,
          },
          error:
            "No readable text could be extracted from this PDF. It appears to be empty or image-only (scanned).",
        };
      }

      return {
        status: "success",
        fileType: "PDF",
        text: combinedText,
        pageCount: totalPages,
        sections,
        metadata: {
          totalPages,
          extractedPages: sections.length,
          title: meta?.info?.Title ?? null,
          author: meta?.info?.Author ?? null,
          subject: meta?.info?.Subject ?? null,
        },
      };
    } finally {
      const destroyable = pdf as { destroy?: () => Promise<void> };
      await destroyable.destroy?.().catch(() => undefined);
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : "PDF parsing error";
    return {
      status: "failed",
      fileType: "PDF",
      text: "",
      pageCount: 0,
      sections: [],
      metadata: {},
      error: `Failed to parse PDF document: ${reason}`,
    };
  }
}

export async function extractDocxDocument(buffer: Buffer): Promise<DocumentExtractionResult> {
  try {
    const htmlResult = await mammoth.convertToHtml({ buffer });
    const structured = htmlToStructuredSections(htmlResult.value);

    let combinedText = structured.text;
    let sections = structured.sections;

    // Fallback to raw text extraction if HTML conversion produced nothing
    if (!combinedText) {
      const rawResult = await mammoth.extractRawText({ buffer });
      const cleanedRaw = normalizeExtractedText(rawResult.value);
      if (cleanedRaw) {
        combinedText = cleanedRaw;
        sections = [{ index: 0, text: cleanedRaw }];
      }
    }

    if (!combinedText) {
      return {
        status: "failed",
        fileType: "DOCX",
        text: "",
        pageCount: 0,
        sections: [],
        metadata: { warningsCount: htmlResult.messages.length },
        error: "DOCX document contains no readable text content.",
      };
    }

    const estimatedPages = Math.max(1, Math.ceil(combinedText.length / 2600));

    return {
      status: "success",
      fileType: "DOCX",
      text: combinedText,
      pageCount: estimatedPages,
      sections,
      metadata: {
        sectionCount: sections.length,
        estimatedPages,
        warningsCount: htmlResult.messages.length,
      },
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "DOCX parsing error";
    return {
      status: "failed",
      fileType: "DOCX",
      text: "",
      pageCount: 0,
      sections: [],
      metadata: {},
      error: `Failed to parse DOCX document: ${reason}`,
    };
  }
}

export async function extractDocumentText(
  buffer: Buffer,
  fileType: AiDocumentType,
): Promise<DocumentExtractionResult> {
  if (fileType === "PDF") {
    return extractPdfDocument(buffer);
  }
  if (fileType === "DOCX") {
    return extractDocxDocument(buffer);
  }
  return {
    status: "failed",
    fileType,
    text: "",
    pageCount: 0,
    sections: [],
    metadata: {},
    error: `Unsupported extraction file type: ${fileType}`,
  };
}
