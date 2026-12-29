import { getAllBlogPosts } from "@/lib/blog";
import { INITIAL_CMS_STATE } from "@/lib/cms/initialData";
import { PROFILE } from "@/lib/profile";
import type { BlogContentBlock, BlogPost } from "@/types/blog";
import type {
  ExperienceItem,
  ServiceItem,
  TestimonialItem,
} from "@/types/cms";

function getApiBaseUrl(): string | null {
  const base =
    process.env.BACKEND_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!base) return null;
  return base.replace(/\/+$/, "") + "/";
}

interface BackendContentItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: unknown;
  category: string;
  tags?: string[];
  author?: string;
  featuredImage?: string;
  featuredAlt?: string;
  readTime?: string;
  featured?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string[];
  canonicalUrl?: string | null;
  status?: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  createdAt?: string | null;
}

const VALID_CATEGORIES = new Set<BlogPost["category"]>([
  "Development",
  "JavaScript",
  "React & Next.js",
  "Backend",
  "AI & Technology",
  "Personal Learnings",
]);

function normalizeCategory(raw?: string): BlogPost["category"] {
  if (raw && VALID_CATEGORIES.has(raw as BlogPost["category"])) {
    return raw as BlogPost["category"];
  }
  return "Development";
}

function normalizeIsoDate(raw?: string | null): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

function normalizeContentBlocks(content: unknown): BlogContentBlock[] {
  if (Array.isArray(content)) {
    const valid = content.filter(
      (b): b is BlogContentBlock =>
        Boolean(b && typeof b === "object" && "type" in b),
    );
    if (valid.length > 0) return valid;
  }
  if (typeof content === "string" && content.trim().length > 0) {
    // Strip HTML tags safely into plain paragraph blocks for SSR crawlability
    const plain = content
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|h[1-6]|li|div)>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .trim();
    const paragraphs = plain
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    return paragraphs.map((text) => ({ type: "paragraph" as const, text }));
  }
  return [];
}

function mapBackendContentToBlogPost(item: BackendContentItem): BlogPost {
  const publishedAt = normalizeIsoDate(item.publishedAt || item.createdAt);
  const updatedAt = normalizeIsoDate(item.updatedAt || item.publishedAt || item.createdAt);
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    excerpt: item.metaDescription?.trim() || item.excerpt,
    category: normalizeCategory(item.category),
    tags: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags : (item.keywords ?? []),
    coverImage:
      item.featuredImage?.trim() ||
      "/assets/images/thumbs/service-fullstack-bright.jpg",
    coverAlt: item.featuredAlt?.trim() || item.title,
    publishedAt,
    updatedAt,
    readTime: item.readTime?.trim() || "4 min read",
    featured: Boolean(item.featured),
    content: normalizeContentBlocks(item.content),
    author: item.author
      ? {
          name: item.author,
          role: PROFILE.shortRole,
          bio: PROFILE.summary[0],
        }
      : undefined,
  };
}

/**
 * Fetches visible public services on the server with ISR.
 * Returns `[]` cleanly when the live API returns an empty list.
 */
export async function getPublicServicesServer(): Promise<ServiceItem[]> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return process.env.NODE_ENV === "production"
      ? INITIAL_CMS_STATE.services.filter((s) => s.visible).sort((a, b) => a.order - b.order)
      : [];
  }

  try {
    const res = await fetch(new URL("api/crm/public/services", apiBase), {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { success?: boolean; items?: unknown };
    if (json.success === false || !Array.isArray(json.items)) return [];
    return (json.items as ServiceItem[]).filter((s) => s && s.visible !== false);
  } catch {
    return [];
  }
}

/**
 * Fetches public experience entries on the server with ISR.
 */
export async function getPublicExperiencesServer(): Promise<ExperienceItem[]> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return process.env.NODE_ENV === "production"
      ? [...INITIAL_CMS_STATE.experience].sort((a, b) => a.order - b.order)
      : [];
  }

  try {
    const res = await fetch(new URL("api/crm/public/experiences", apiBase), {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { success?: boolean; items?: unknown };
    if (json.success === false || !Array.isArray(json.items)) return [];
    return json.items as ExperienceItem[];
  } catch {
    return [];
  }
}

/**
 * Fetches visible public testimonials on the server with ISR.
 */
export async function getPublicTestimonialsServer(): Promise<TestimonialItem[]> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return process.env.NODE_ENV === "production"
      ? INITIAL_CMS_STATE.testimonials.filter((t) => t.visible)
      : [];
  }

  try {
    const res = await fetch(new URL("api/crm/public/testimonials", apiBase), {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { success?: boolean; items?: unknown };
    if (json.success === false || !Array.isArray(json.items)) return [];
    return (json.items as TestimonialItem[]).filter((t) => t && t.visible !== false);
  } catch {
    return [];
  }
}

/**
 * Fetches LIVE blog posts from PostgreSQL via `/api/content/public`.
 * - Strictly excludes drafts/queued items (only `status === "LIVE"`).
 * - If API responds `200 OK` with `[]`, returns `[]` (no stale static fallback).
 * - Falls back to static `BLOG_POSTS` only when `NEXT_PUBLIC_API_URL` is unconfigured.
 */
export async function getPublicBlogPostsServer(): Promise<BlogPost[]> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return getAllBlogPosts();
  }

  try {
    const res = await fetch(
      new URL("api/content/public?limit=100", apiBase),
      { next: { revalidate: 300 } },
    );
    if (!res.ok) {
      console.error(`[seo:blog] Public content API returned HTTP ${res.status}`);
      return [];
    }
    const json = (await res.json()) as { success?: boolean; items?: unknown };
    if (json.success === false || !Array.isArray(json.items)) {
      console.error("[seo:blog] Public content API returned malformed payload");
      return [];
    }
    return (json.items as BackendContentItem[])
      .filter((item) => item && item.slug && (!item.status || item.status === "LIVE"))
      .map(mapBackendContentToBlogPost);
  } catch (err) {
    console.error(
      "[seo:blog] Failed to fetch public blog posts:",
      err instanceof Error ? err.message : err,
    );
    return [];
  }
}

export async function getPublicBlogPostBySlugServer(
  slug: string,
): Promise<BlogPost | null> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return getAllBlogPosts().find((p) => p.slug === slug) ?? null;
  }

  try {
    const res = await fetch(
      new URL(`api/content/public/${encodeURIComponent(slug)}`, apiBase),
      { next: { revalidate: 300 } },
    );
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: BackendContentItem;
    };
    if (json.success === false || !json.data || !json.data.slug) return null;
    if (json.data.status && json.data.status !== "LIVE") return null;
    return mapBackendContentToBlogPost(json.data);
  } catch {
    return null;
  }
}
