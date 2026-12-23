import { Readable } from "node:stream";
import ExcelJS from "exceljs";
import { ContentLifecycleStatus } from "@prisma/client";
import {
  SLUG_REGEX,
  slugify,
} from "../validators/content.validator.js";

export const TEMPLATE_COLUMNS = [
  "title",
  "slug",
  "excerpt",
  "content",
  "category",
  "tags",
  "author",
  "featuredImage",
  "metaTitle",
  "metaDescription",
  "keywords",
  "status",
] as const;

export const REQUIRED_COLUMNS = [
  "title",
  "excerpt",
  "content",
  "category",
  "featuredImage",
] as const;

const SAMPLE_ROWS = [
  {
    title: "Getting Started With TypeScript Strict Mode",
    slug: "getting-started-with-typescript-strict-mode",
    excerpt:
      "How enabling strict mode in TypeScript catches real production bugs before deployment.",
    content:
      "<h2>Why Strict Mode Matters</h2><p>Enabling <strong>strict: true</strong> in tsconfig.json eliminates entire classes of null and undefined runtime errors.</p><ul><li>Turn on noImplicitAny</li><li>Enable strictNullChecks</li><li>Type API boundaries with Zod</li></ul>",
    category: "Development",
    tags: "TypeScript, Engineering, Best Practices",
    author: "Rishi Srivastav",
    featuredImage: "/assets/images/thumbs/service-fullstack-bright.jpg",
    metaTitle: "Getting Started With TypeScript Strict Mode | Rishi Srivastav",
    metaDescription:
      "Learn how to safely migrate your codebase to TypeScript strict mode and prevent runtime bugs.",
    keywords: "typescript strict mode, tsconfig, type safety",
    status: "QUEUE",
  },
  {
    title: "Optimizing PostgreSQL Queries With Composite Indexes",
    slug: "optimizing-postgresql-queries-with-composite-indexes",
    excerpt:
      "Practical indexing strategies for paginated admin tables and filtered API endpoints.",
    content:
      "<h2>Read Patterns First</h2><p>Always design composite indexes around your most frequent <code>WHERE</code> and <code>ORDER BY</code> clauses.</p>",
    category: "Backend",
    tags: "PostgreSQL, Prisma, Performance",
    author: "Rishi Srivastav",
    featuredImage: "/assets/images/thumbs/service-backend-api-bright.jpg",
    metaTitle: "PostgreSQL Composite Indexes Guide | Rishi Srivastav",
    metaDescription:
      "Speed up filtered and paginated PostgreSQL queries using properly ordered composite indexes.",
    keywords: "postgresql indexes, prisma performance, sql optimization",
    status: "DRAFT",
  },
];

const INSTRUCTIONS_ROWS = [
  {
    column: "title",
    required: "YES",
    format: "Plain text (1–220 chars)",
    meaning: "Headline of the article displayed in Queue, Live, and public blog pages.",
    example: "Getting Started With TypeScript Strict Mode",
  },
  {
    column: "slug",
    required: "NO (auto)",
    format: "lowercase-hyphen-slug (unique)",
    meaning: "URL identifier. Auto-generated from title if blank. Must be unique across DB and file.",
    example: "getting-started-with-typescript-strict-mode",
  },
  {
    column: "excerpt",
    required: "YES",
    format: "Plain text (1–600 chars)",
    meaning: "Short 1–2 sentence summary used on blog cards and search snippets.",
    example: "How enabling strict mode catches bugs early.",
  },
  {
    column: "content",
    required: "YES",
    format: "HTML or plain text",
    meaning: "Full article body. Supports HTML from rich text editors (<h2>, <p>, <ul>, <code>).",
    example: "<h2>Intro</h2><p>Article content here.</p>",
  },
  {
    column: "category",
    required: "YES",
    format: "Plain text (1–80 chars)",
    meaning: "Primary category for filtering and badges.",
    example: "Development, Backend, React & Next.js",
  },
  {
    column: "tags",
    required: "NO",
    format: "Comma-separated values",
    meaning: "Topic tags attached to the article.",
    example: "TypeScript, Next.js, Architecture",
  },
  {
    column: "author",
    required: "NO",
    format: "Plain text (defaults to Rishi Srivastav)",
    meaning: "Author display name shown in Queue and article views.",
    example: "Rishi Srivastav",
  },
  {
    column: "featuredImage",
    required: "YES",
    format: "Relative path (/...) or http(s) URL",
    meaning: "Cover image URL (recommended 16:9 ratio).",
    example: "/assets/images/thumbs/service-fullstack-bright.jpg",
  },
  {
    column: "metaTitle",
    required: "NO",
    format: "Plain text (<= 60 chars recommended)",
    meaning: "Custom SEO title for Google Search results.",
    example: "TypeScript Strict Mode Guide | Rishi Srivastav",
  },
  {
    column: "metaDescription",
    required: "NO",
    format: "Plain text (<= 160 chars recommended)",
    meaning: "Custom SEO meta description. Falls back to excerpt if blank.",
    example: "Learn how to adopt TypeScript strict mode smoothly.",
  },
  {
    column: "keywords",
    required: "NO",
    format: "Comma-separated values",
    meaning: "SEO target keywords.",
    example: "typescript, strict mode, web dev",
  },
  {
    column: "status",
    required: "NO",
    format: "DRAFT or QUEUE (defaults to QUEUE)",
    meaning: "Initial lifecycle status. Bulk import never publishes directly to LIVE.",
    example: "QUEUE",
  },
];

function escapeCsvCell(value: string): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function generateCsvTemplate(): Promise<string> {
  const headerLine = TEMPLATE_COLUMNS.join(",");
  const dataLines = SAMPLE_ROWS.map((row) =>
    TEMPLATE_COLUMNS.map((col) => escapeCsvCell(row[col])).join(","),
  );
  return [headerLine, ...dataLines].join("\r\n");
}

export async function generateExcelTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Rishi Portfolio CMS";
  workbook.created = new Date();

  // Sheet 1: Sample Data
  const dataSheet = workbook.addWorksheet("Sample Data");
  dataSheet.columns = TEMPLATE_COLUMNS.map((key) => ({
    header: key,
    key,
    width: key === "content" ? 48 : key === "excerpt" || key === "metaDescription" ? 36 : key === "title" || key === "slug" ? 32 : 20,
  }));

  const headerRow = dataSheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF18181B" },
  };
  headerRow.height = 24;
  headerRow.alignment = { vertical: "middle" };

  for (const row of SAMPLE_ROWS) {
    dataSheet.addRow(row);
  }
  dataSheet.views = [{ state: "frozen", ySplit: 1 }];

  // Sheet 2: Column Instructions
  const infoSheet = workbook.addWorksheet("Column Instructions");
  infoSheet.columns = [
    { header: "Column", key: "column", width: 18 },
    { header: "Required", key: "required", width: 14 },
    { header: "Expected Format", key: "format", width: 32 },
    { header: "Description", key: "meaning", width: 52 },
    { header: "Example Value", key: "example", width: 42 },
  ];

  const infoHeader = infoSheet.getRow(1);
  infoHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  infoHeader.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1D4ED8" },
  };
  infoHeader.height = 24;
  infoHeader.alignment = { vertical: "middle" };

  for (const row of INSTRUCTIONS_ROWS) {
    infoSheet.addRow(row);
  }

  infoSheet.addRow({});
  const noteRow = infoSheet.addRow({
    column: "HOW TO UPLOAD",
    required: "—",
    format: ".xlsx or .csv (max 5 MB)",
    meaning:
      "1. Replace sample rows in 'Content Template' with your articles. 2. Keep exact column header names in row 1. 3. Upload in Admin → Content Queue → Bulk Upload. 4. Review validation preview before confirming import.",
    example: "All imported rows enter QUEUE or DRAFT (never LIVE directly).",
  });
  noteRow.font = { bold: true };
  infoSheet.views = [{ state: "frozen", ySplit: 1 }];

  // Sheet 3: Example Values
  const exampleSheet = workbook.addWorksheet("Example Values");
  exampleSheet.columns = [
    { header: "Column", key: "column", width: 20 },
    { header: "Valid Example", key: "valid", width: 46 },
    { header: "Invalid Example", key: "invalid", width: 38 },
    { header: "Fix Suggestion", key: "suggestion", width: 46 },
  ];
  const exHeader = exampleSheet.getRow(1);
  exHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  exHeader.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF047857" },
  };
  exHeader.height = 24;
  exHeader.alignment = { vertical: "middle" };
  exampleSheet.addRow({
    column: "slug",
    valid: "building-scalable-nextjs-apps",
    invalid: "Building Scalable Apps!",
    suggestion: "Use lowercase letters, numbers, and hyphens only.",
  });
  exampleSheet.addRow({
    column: "status",
    valid: "QUEUE or DRAFT",
    invalid: "LIVE",
    suggestion: "Bulk imports cannot publish directly to LIVE.",
  });
  exampleSheet.addRow({
    column: "featuredImage",
    valid: "https://ik.imagekit.io/.../cover.jpg",
    invalid: "cover.jpg",
    suggestion: "Provide a relative path starting with / or full http(s) URL.",
  });
  exampleSheet.addRow({
    column: "tags / keywords",
    valid: "Next.js, React, TypeScript",
    invalid: '["Next.js","React"]',
    suggestion: "Use plain comma-separated text.",
  });
  exampleSheet.views = [{ state: "frozen", ySplit: 1 }];

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export interface ParsedImportRow {
  rowNumber: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  featuredImage: string;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string[];
  status: "DRAFT" | "QUEUE";
}

export interface ImportRowError {
  rowNumber: number;
  title: string;
  slug: string;
  errors: string[];
}

export interface BulkValidationResult {
  validRows: ParsedImportRow[];
  invalidRows: ImportRowError[];
  headerErrors: string[];
  summary: {
    totalRows: number;
    validCount: number;
    invalidCount: number;
  };
}

function cellToString(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value).trim();
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    if ("text" in value && typeof value.text === "string") return value.text.trim();
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join("").trim();
    }
    if ("result" in value && value.result !== undefined && value.result !== null) {
      return String(value.result).trim();
    }
  }
  return String(value).trim();
}

function parseList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function parseAndValidateSpreadsheet(
  buffer: Buffer,
  fileName: string,
  existingDbSlugs: Set<string>,
): Promise<BulkValidationResult> {
  const lower = fileName.toLowerCase();
  const workbook = new ExcelJS.Workbook();

  if (lower.endsWith(".csv")) {
    await workbook.csv.read(Readable.from(buffer));
  } else if (lower.endsWith(".xlsx")) {
    await workbook.xlsx.load(
      buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer,
    );
  } else {
    return {
      validRows: [],
      invalidRows: [],
      headerErrors: ["Unsupported file type. Only .csv and .xlsx files are accepted."],
      summary: { totalRows: 0, validCount: 0, invalidCount: 0 },
    };
  }

  const sheet = workbook.worksheets[0];
  if (!sheet) {
    return {
      validRows: [],
      invalidRows: [],
      headerErrors: ["The uploaded file contains no worksheets or rows."],
      summary: { totalRows: 0, validCount: 0, invalidCount: 0 },
    };
  }

  const headerMap = new Map<string, number>();
  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell, colNumber) => {
    const key = cellToString(cell.value).toLowerCase();
    if (key) headerMap.set(key, colNumber);
  });

  const headerErrors: string[] = [];
  for (const col of REQUIRED_COLUMNS) {
    if (!headerMap.has(col.toLowerCase())) {
      headerErrors.push(`Missing required column header: "${col}"`);
    }
  }

  if (headerErrors.length > 0) {
    return {
      validRows: [],
      invalidRows: [],
      headerErrors,
      summary: { totalRows: 0, validCount: 0, invalidCount: 0 },
    };
  }

  const getCell = (row: ExcelJS.Row, colName: string): string => {
    const colIdx = headerMap.get(colName.toLowerCase());
    if (!colIdx) return "";
    return cellToString(row.getCell(colIdx).value);
  };

  const validRows: ParsedImportRow[] = [];
  const invalidRows: ImportRowError[] = [];
  const seenFileSlugs = new Set<string>();

  for (let r = 2; r <= sheet.rowCount; r += 1) {
    const row = sheet.getRow(r);
    const title = getCell(row, "title");
    const rawSlug = getCell(row, "slug");
    const excerpt = getCell(row, "excerpt");
    const content = getCell(row, "content");
    const category = getCell(row, "category");
    const tagsRaw = getCell(row, "tags");
    const author = getCell(row, "author") || "Rishi Srivastav";
    const featuredImage = getCell(row, "featuredImage");
    const metaTitle = getCell(row, "metaTitle") || null;
    const metaDescription = getCell(row, "metaDescription") || null;
    const keywordsRaw = getCell(row, "keywords");
    const statusRaw = (getCell(row, "status") || "QUEUE").toUpperCase();

    // Skip completely empty rows
    if (!title && !rawSlug && !excerpt && !content && !category && !featuredImage) {
      continue;
    }

    const rowErrors: string[] = [];
    const slug = rawSlug ? slugify(rawSlug) : slugify(title);

    if (!title) rowErrors.push("title is required");
    if (!slug) rowErrors.push("slug could not be generated (title/slug missing)");
    else if (!SLUG_REGEX.test(slug)) rowErrors.push("slug format is invalid");
    else if (seenFileSlugs.has(slug)) rowErrors.push(`duplicate slug "${slug}" inside uploaded file`);
    else if (existingDbSlugs.has(slug)) rowErrors.push(`slug "${slug}" already exists in database`);

    if (!excerpt) rowErrors.push("excerpt is required");
    if (!content) rowErrors.push("content is required");
    if (!category) rowErrors.push("category is required");
    if (!featuredImage) {
      rowErrors.push("featuredImage is required");
    } else if (
      !featuredImage.startsWith("/") &&
      !featuredImage.startsWith("http://") &&
      !featuredImage.startsWith("https://")
    ) {
      rowErrors.push("featuredImage must start with /, http://, or https://");
    }

    let resolvedStatus: "DRAFT" | "QUEUE" = ContentLifecycleStatus.QUEUE;
    if (statusRaw === "DRAFT") {
      resolvedStatus = ContentLifecycleStatus.DRAFT;
    } else if (statusRaw === "QUEUE") {
      resolvedStatus = ContentLifecycleStatus.QUEUE;
    } else if (statusRaw === "LIVE") {
      rowErrors.push('status cannot be "LIVE" on bulk import (use DRAFT or QUEUE, then publish from Queue)');
    } else {
      rowErrors.push(`invalid status "${statusRaw}" (expected DRAFT or QUEUE)`);
    }

    if (rowErrors.length > 0) {
      invalidRows.push({
        rowNumber: r,
        title: title || "(untitled)",
        slug: slug || "—",
        errors: rowErrors,
      });
    } else {
      seenFileSlugs.add(slug);
      validRows.push({
        rowNumber: r,
        title,
        slug,
        excerpt,
        content,
        category,
        tags: parseList(tagsRaw),
        author,
        featuredImage,
        metaTitle,
        metaDescription,
        keywords: parseList(keywordsRaw),
        status: resolvedStatus,
      });
    }
  }

  return {
    validRows,
    invalidRows,
    headerErrors: [],
    summary: {
      totalRows: validRows.length + invalidRows.length,
      validCount: validRows.length,
      invalidCount: invalidRows.length,
    },
  };
}
