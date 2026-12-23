import { ContentLifecycleStatus } from "@prisma/client";
import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function estimateReadTimeFromContent(content: unknown): string {
  let text = "";
  if (typeof content === "string") {
    text = content.replace(/<[^>]+>/g, " ");
  } else if (Array.isArray(content)) {
    text = content
      .map((block) => {
        if (!block || typeof block !== "object") return "";
        const rec = block as Record<string, unknown>;
        const parts: string[] = [];
        if (typeof rec.text === "string") parts.push(rec.text.replace(/<[^>]+>/g, " "));
        if (typeof rec.title === "string") parts.push(rec.title);
        if (typeof rec.code === "string") parts.push(rec.code);
        if (Array.isArray(rec.items)) {
          for (const item of rec.items) {
            if (typeof item === "string") parts.push(item);
          }
        }
        return parts.join(" ");
      })
      .join(" ");
  }
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export const blogContentBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string(),
    link: z
      .object({
        label: z.string(),
        href: z.string(),
        external: z.boolean().optional(),
      })
      .optional(),
  }),
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]),
    id: z.string(),
    text: z.string(),
  }),
  z.object({
    type: z.literal("code"),
    language: z.string(),
    filename: z.string().optional(),
    code: z.string(),
  }),
  z.object({
    type: z.literal("callout"),
    title: z.string(),
    text: z.string(),
    tone: z.enum(["accent", "neutral"]).optional(),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string(),
    attribution: z.string().optional(),
  }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean().optional(),
    items: z.array(z.string()),
  }),
]);

export const contentPayloadSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(220),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(220)
    .regex(SLUG_REGEX, "Slug must use lowercase letters, numbers, and hyphens only"),
  excerpt: z.string().trim().min(1, "Excerpt is required").max(600),
  content: z
    .union([z.string().min(1, "Content is required"), z.array(blogContentBlockSchema).min(1)])
    .transform((val) =>
      typeof val === "string" ? [{ type: "paragraph" as const, text: val }] : val,
    ),
  category: z.string().trim().min(1, "Category is required").max(80),
  tags: z.array(z.string().trim().min(1).max(50)).max(25).default([]),
  author: z.string().trim().min(1, "Author is required").max(100).default("Rishi Srivastav"),
  featuredImage: z
    .string()
    .trim()
    .min(1, "Featured image is required")
    .max(500)
    .refine(
      (url) => url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://"),
      "Featured image must be a relative path (/...) or http(s) URL",
    ),
  featuredImageFileId: z.string().trim().max(200).optional().nullable(),
  featuredAlt: z.string().trim().max(300).optional().default(""),
  readTime: z.string().trim().max(40).optional(),
  featured: z.boolean().optional().default(false),
  metaTitle: z.string().trim().max(160).optional().nullable(),
  metaDescription: z.string().trim().max(320).optional().nullable(),
  keywords: z.array(z.string().trim().min(1).max(60)).max(30).optional().default([]),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine(
      (val) => !val || val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
      "Canonical URL must be a valid URL or relative path",
    ),
});

export const createContentSchema = contentPayloadSchema.extend({
  status: z.enum([ContentLifecycleStatus.DRAFT, ContentLifecycleStatus.QUEUE]).optional().default(ContentLifecycleStatus.QUEUE),
});

/**
 * Notice: `status` is intentionally NOT accepted in updateContentSchema!
 * Lifecycle transitions happen ONLY through explicit `/publish` or `/queue` endpoints
 * so editing a QUEUE item ALWAYS keeps it in QUEUE and editing a LIVE item ALWAYS keeps it LIVE.
 */
export const updateContentSchema = contentPayloadSchema.partial();

export const listContentQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  status: z
    .enum(["DRAFT", "QUEUE", "LIVE", "NON_LIVE", "ALL"])
    .optional()
    .default("ALL"),
  sort: z
    .enum(["newest", "oldest", "updated", "queueOrder"])
    .optional()
    .default("newest"),
});

export const bulkIdsSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Select at least one item").max(200),
});

export const bulkStatusSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Select at least one item").max(200),
  status: z.nativeEnum(ContentLifecycleStatus),
});

export const bulkCommitRowSchema = contentPayloadSchema.extend({
  status: z
    .enum([ContentLifecycleStatus.DRAFT, ContentLifecycleStatus.QUEUE])
    .default(ContentLifecycleStatus.QUEUE),
});

export const bulkCommitSchema = z.object({
  rows: z.array(bulkCommitRowSchema).min(1, "No valid rows to import").max(500),
});

export type CreateContentInput = z.infer<typeof createContentSchema>;
export type UpdateContentInput = z.infer<typeof updateContentSchema>;
export type ListContentQuery = z.infer<typeof listContentQuerySchema>;
export type BulkCommitRow = z.infer<typeof bulkCommitRowSchema>;
