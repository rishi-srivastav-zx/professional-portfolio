import { BLOG_CATEGORIES } from "@/lib/blog";
import { PROFILE } from "@/lib/profile";
import type { BlogAuthor, BlogCategory, BlogContentBlock, BlogPost } from "@/types";
import type { AdminBlogPost } from "@/types/cms";

export const DEFAULT_BLOG_AUTHOR: BlogAuthor = {
  name: PROFILE.fullName,
  role: PROFILE.shortRole,
  bio: "Full Stack Developer building scalable apps with React, Next.js, Node.js, TypeScript, and MongoDB.",
  avatar: "/assets/images/thumbs/rishi-footer-thumb.png",
  linkedinUrl: PROFILE.contact.linkedinUrl,
  email: PROFILE.contact.email,
  portfolioUrl: PROFILE.contact.portfolioUrl,
};

export type EditableBlogCategory = Exclude<BlogCategory, "All Articles">;

export const BLOG_EDITOR_CATEGORIES: readonly EditableBlogCategory[] = BLOG_CATEGORIES.filter(
  (category): category is EditableBlogCategory => category !== "All Articles",
);

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyBlog(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function isValidBlogSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

export function countContentWords(blocks: BlogContentBlock[]): number {
  let words = 0;
  const count = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    words += trimmed.split(/\s+/).length;
  };

  for (const block of blocks) {
    switch (block.type) {
      case "heading":
        count(block.text);
        break;
      case "paragraph":
        count(block.text);
        if (block.link?.label) count(block.link.label);
        break;
      case "code":
        count(block.code);
        break;
      case "callout":
        count(block.title);
        count(block.text);
        break;
      case "quote":
        count(block.text);
        if (block.attribution) count(block.attribution);
        break;
      case "list":
        for (const item of block.items) count(item);
        break;
    }
  }
  return words;
}

export function calculateReadingTime(blocks: BlogContentBlock[]): string {
  const words = countContentWords(blocks);
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function createEmptyBlock(type: BlogContentBlock["type"]): BlogContentBlock {
  const suffix = Math.random().toString(36).slice(2, 6);
  switch (type) {
    case "heading":
      return {
        type: "heading",
        level: 2,
        id: `section-${suffix}`,
        text: "",
      };
    case "paragraph":
      return {
        type: "paragraph",
        text: "",
      };
    case "code":
      return {
        type: "code",
        language: "ts",
        filename: "",
        code: "",
      };
    case "callout":
      return {
        type: "callout",
        tone: "accent",
        title: "",
        text: "",
      };
    case "quote":
      return {
        type: "quote",
        text: "",
        attribution: "",
      };
    case "list":
      return {
        type: "list",
        ordered: false,
        items: [""],
      };
  }
}

export function cloneBlogBlock(block: BlogContentBlock): BlogContentBlock {
  if (block.type === "list") {
    return { ...block, items: [...block.items] };
  }
  if (block.type === "paragraph" && block.link) {
    return { ...block, link: { ...block.link } };
  }
  if (block.type === "heading") {
    return { ...block, id: `${block.id || "section"}-copy` };
  }
  return { ...block };
}

export function createEmptyBlogDraft(): Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string } {
  const today = new Date().toISOString().slice(0, 10);
  return {
    slug: "",
    title: "",
    excerpt: "",
    category: "Development",
    tags: [],
    coverImage: "/assets/images/thumbs/service-fullstack-bright.jpg",
    coverAlt: "",
    publishedAt: today,
    readTime: "1 min read",
    featured: false,
    status: "draft",
    author: { ...DEFAULT_BLOG_AUTHOR },
    content: [
      {
        type: "paragraph",
        text: "",
      },
    ],
    seo: {
      seoTitle: "",
      metaDescription: "",
      keywords: [],
      canonicalUrl: "",
      ogImage: "",
      ogDescription: "",
    },
  };
}

export function toPublicBlogPost(
  draft: AdminBlogPost | (Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string }),
): BlogPost {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: draft.id ?? "NEW",
    slug: draft.slug || "untitled-post",
    title: draft.title || "Untitled Article",
    excerpt: draft.excerpt || "Write a short excerpt to summarize this article for readers.",
    category: draft.category,
    tags: draft.tags,
    coverImage: draft.coverImage || "/assets/images/thumbs/service-fullstack-bright.jpg",
    coverAlt: draft.coverAlt || draft.title || "Blog cover image",
    publishedAt: draft.publishedAt || today,
    updatedAt: "updatedAt" in draft && draft.updatedAt ? draft.updatedAt : today,
    readTime: draft.readTime || calculateReadingTime(draft.content),
    featured: draft.featured,
    author: draft.author ?? { ...DEFAULT_BLOG_AUTHOR },
    content: draft.content,
  };
}

export const BLOCK_TYPE_META: Record<
  BlogContentBlock["type"],
  { label: string; short: string; description: string }
> = {
  heading: { label: "Heading", short: "H2/H3", description: "Section title with anchor ID" },
  paragraph: { label: "Paragraph", short: "Text", description: "Body copy with optional link" },
  code: { label: "Code Block", short: "Code", description: "Syntax snippet & filename" },
  callout: { label: "Callout", short: "Note", description: "Highlighted tip or note box" },
  quote: { label: "Quote", short: "Quote", description: "Editorial blockquote & author" },
  list: { label: "List", short: "List", description: "Bullet or numbered items" },
};
