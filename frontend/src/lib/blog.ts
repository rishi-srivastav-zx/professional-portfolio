import type { BlogCategory, BlogPost } from "@/types";

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  "All Articles",
  "Development",
  "JavaScript",
  "React & Next.js",
  "Backend",
  "AI & Technology",
  "Personal Learnings",
] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "01",
    slug: "building-scalable-nextjs-apps-without-over-engineering",
    title: "Building Scalable Next.js Apps Without Over-Engineering",
    excerpt:
      "A practical breakdown of folder boundaries, Server vs Client Components, and keeping full-stack architecture calm as features grow.",
    category: "React & Next.js",
    tags: ["Next.js", "React", "TypeScript", "Architecture"],
    coverImage: "/assets/images/thumbs/service-fullstack-bright.webp",
    coverAlt:
      "Bright orange and coral 3D flowing ribbon planes representing layered full-stack Next.js architecture",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-18",
    readTime: "7 min read",
    featured: true,
    content: [
      {
        type: "paragraph",
        text: "When starting a new Next.js project, it is tempting to reach for every abstraction on day one: state libraries, repository layers, micro-folders, and deeply nested hooks. Most real-world apps stay far healthier when structure grows only in response to actual complexity.",
      },
      {
        type: "heading",
        level: 2,
        id: "start-with-server-first",
        text: "Default to Server Components, Earn Every Client Boundary",
      },
      {
        type: "paragraph",
        text: "The App Router makes it natural to keep layout chrome, data shaping, and static markup on the server. Push 'use client' down to the smallest leaf component that actually needs browser state, event handlers, or observers.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "src/components/blog/CategoryFilter.tsx",
        code: `// Keep the page shell on the server, isolate interactive state.
"use client";

import { useState } from "react";

export function CategoryFilter({ items }: { items: string[] }) {
  const [active, setActive] = useState("All Articles");

  return (
    <div className="blog-filter-bar" role="tablist">
      {items.map((item) => (
        <button
          key={item}
          role="tab"
          aria-selected={active === item}
          onClick={() => setActive(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}`,
      },
      {
        type: "callout",
        tone: "accent",
        title: "Practical Rule of Thumb",
        text: "If a component only renders props and links, it belongs on the server. Add client interactivity only at the edge where users click, type, filter, or scroll.",
      },
      {
        type: "heading",
        level: 2,
        id: "keep-folders-boring",
        text: "Keep Folder Boundaries Boring and Predictable",
      },
      {
        type: "paragraph",
        text: "A predictable layout saves hours when jumping between features six months later. Grouping by responsibility keeps imports short and obvious:",
      },
      {
        type: "list",
        items: [
          "src/app/ — Route shells, metadata, static generation, and layout wiring.",
          "src/components/ — Reusable layout, section, and feature components with co-located CSS.",
          "src/lib/ — Pure utilities, typed content sources, and configuration constants.",
          "src/types/ — Shared TypeScript interfaces used across pages and components.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "typed-content-first",
        text: "Model Content as Structured Data",
      },
      {
        type: "paragraph",
        text: "Whether your data comes from MongoDB, PostgreSQL, or a local TypeScript module, defining explicit discriminated unions for UI blocks eliminates brittle HTML string injection and catches mistakes at build time.",
      },
      {
        type: "quote",
        text: "Good architecture rarely looks clever. It feels obvious to the next developer opening the file at midnight.",
      },
      {
        type: "paragraph",
        text: "If you are exploring the official Next.js App Router mental model, the core documentation remains the cleanest reference point.",
        link: {
          label: "Read Next.js App Router Docs",
          href: "https://nextjs.org/docs/app",
          external: true,
        },
      },
    ],
  },
  {
    id: "02",
    slug: "structuring-clean-rest-apis-with-node-and-express",
    title: "Structuring Clean REST APIs With Node.js & Express",
    excerpt:
      "Consistent status codes, predictable response shapes, request validation, and separating routes from business logic without unnecessary boilerplate.",
    category: "Backend",
    tags: ["Node.js", "Express.js", "REST APIs", "MongoDB"],
    coverImage: "/assets/images/thumbs/service-backend-api-bright.webp",
    coverAlt:
      "Cream, alabaster, and champagne-gold 3D architectural columns connected by glass conduits representing REST API systems",
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-02",
    readTime: "6 min read",
    featured: false,
    content: [
      {
        type: "paragraph",
        text: "An API becomes frustrating to consume long before it becomes slow. Inconsistent field names, vague 500 errors, and giant route handlers make frontend integration feel like guesswork.",
      },
      {
        type: "heading",
        level: 2,
        id: "consistent-envelopes",
        text: "Design Predictable Response Shapes",
      },
      {
        type: "paragraph",
        text: "Every endpoint should return a clear contract for both success and failure. When clients know what shape to expect, error handling becomes boring—and boring error handling is reliable.",
      },
      {
        type: "code",
        language: "ts",
        filename: "src/utils/apiResponse.ts",
        code: `import type { Response } from "express";

export function sendSuccess<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({
    success: true,
    data,
  });
}

export function sendError(res: Response, message: string, status = 400) {
  return res.status(status).json({
    success: false,
    error: { message },
  });
}`,
      },
      {
        type: "heading",
        level: 2,
        id: "separate-concerns",
        text: "Split Routes, Controllers, and Data Access",
      },
      {
        type: "list",
        items: [
          "Routes map HTTP verbs and paths to middleware and handlers.",
          "Controllers parse validated inputs, call service logic, and send responses.",
          "Services enforce business rules without knowing about req or res.",
          "Centralized error middleware translates thrown errors into clean HTTP statuses.",
        ],
      },
      {
        type: "callout",
        tone: "neutral",
        title: "Validate at the Boundary",
        text: "Validate query parameters, route IDs, and request bodies before touching MongoDB or PostgreSQL. Failing early with a 400 response prevents subtle database errors later.",
      },
      {
        type: "paragraph",
        text: "Once these small habits become muscle memory, adding pagination, filtering, authentication middleware, or audit logging feels straightforward instead of risky.",
      },
    ],
  },
  {
    id: "03",
    slug: "designing-admin-dashboards-that-actually-feel-calm",
    title: "Designing Admin Dashboards That Actually Feel Calm",
    excerpt:
      "Lessons from building CRUD panels, role-based access flows, and activity logs where clarity and hierarchy matter more than flashy charts.",
    category: "Development",
    tags: ["Dashboards", "RBAC", "UI/UX", "CRUD"],
    coverImage: "/assets/images/thumbs/service-dashboards-auth-bright.webp",
    coverAlt:
      "Bright lavender, pastel pink, and sky-blue light-mode admin dashboard interface with analytics and security verification card",
    publishedAt: "2026-11-12",
    updatedAt: "2026-11-15",
    readTime: "5 min read",
    featured: false,
    content: [
      {
        type: "paragraph",
        text: "People spend hours inside admin panels trying to answer simple questions: Who updated this record? Is this user active? Why did a request fail? Visual noise gets in the way immediately.",
      },
      {
        type: "heading",
        level: 2,
        id: "prioritize-scannability",
        text: "Make Tables Scannable Before Adding Charts",
      },
      {
        type: "paragraph",
        text: "Start with strong typography, crisp alignment, clear status badges, and fast filtering. Numeric columns align right, primary identifiers stay bold, and destructive actions sit behind explicit confirmation.",
      },
      {
        type: "heading",
        level: 2,
        id: "role-based-access",
        text: "Treat Permissions as Both UI and Server Rules",
      },
      {
        type: "paragraph",
        text: "Hiding a button in React improves UX, but real security always happens on the backend. Centralize role checks so both routes and UI states read from a single capability map.",
      },
      {
        type: "code",
        language: "ts",
        filename: "src/lib/permissions.ts",
        code: `export type Role = "admin" | "editor" | "viewer";

const ROLE_CAPABILITIES: Record<Role, string[]> = {
  admin: ["users:read", "users:write", "logs:read", "settings:write"],
  editor: ["users:read", "logs:read"],
  viewer: ["logs:read"],
};

export function can(role: Role, capability: string): boolean {
  return ROLE_CAPABILITIES[role]?.includes(capability) ?? false;
}`,
      },
      {
        type: "callout",
        tone: "accent",
        title: "Activity Logs Save Hours",
        text: "Recording actor, action, target entity, and timestamp from day one makes debugging unexpected state changes dramatically easier for both teams and support.",
      },
    ],
  },
  {
    id: "04",
    slug: "modern-javascript-patterns-i-use-every-day",
    title: "Modern JavaScript Patterns I Actually Use Every Day",
    excerpt:
      "Skipping clever one-liners in favour of readable async flows, safe data transforms, AbortController cleanup, and clean state updates.",
    category: "JavaScript",
    tags: ["JavaScript", "TypeScript", "Async", "Frontend"],
    coverImage: "/assets/images/thumbs/service-frontend-ui-bright.webp",
    coverAlt:
      "Sky blue, mint, and cream studio preview of responsive desktop and mobile web interfaces",
    publishedAt: "2026-10-22",
    updatedAt: "2026-10-25",
    readTime: "5 min read",
    featured: false,
    content: [
      {
        type: "paragraph",
        text: "Readable JavaScript ages far better than clever JavaScript. Over time, a small set of dependable patterns replaces most ad-hoc tricks.",
      },
      {
        type: "heading",
        level: 2,
        id: "abortable-fetches",
        text: "Cancel Stale Requests With AbortController",
      },
      {
        type: "paragraph",
        text: "Search inputs and tab filters frequently fire overlapping requests. Cancelling the previous request keeps fast typists from seeing outdated responses overwrite fresh data.",
      },
      {
        type: "code",
        language: "ts",
        filename: "useSearchQuery.ts",
        code: `useEffect(() => {
  const controller = new AbortController();

  async function run() {
    try {
      const res = await fetch(\`/api/search?q=\${encodeURIComponent(query)}\`, {
        signal: controller.signal,
      });
      if (!res.ok) return;
      const data = await res.json();
      setResults(data);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Something went wrong.");
      }
    }
  }

  run();
  return () => controller.abort();
}, [query]);`,
      },
      {
        type: "heading",
        level: 2,
        id: "small-pure-helpers",
        text: "Prefer Small Pure Helpers Over Deeply Nested Ternaries",
      },
      {
        type: "list",
        items: [
          "Use early returns to flatten conditional logic.",
          "Group repeated formatting rules into pure functions.",
          "Use Map or Record lookups instead of long switch statements for labels and styles.",
          "Keep side effects explicitly isolated from data transforms.",
        ],
      },
    ],
  },
  {
    id: "05",
    slug: "practical-ai-workflows-for-full-stack-developers",
    title: "Practical AI Workflows for Full-Stack Developers",
    excerpt:
      "Using AI assistants as a sharp thinking partner for architecture checks, edge-case testing, and documentation—without handing over engineering judgment.",
    category: "AI & Technology",
    tags: ["AI", "Workflow", "Engineering", "Productivity"],
    coverImage: "/assets/images/thumbs/blog-ai-workflows.webp",
    coverAlt:
      "Minimalist glass prisms and architectural geometric blocks on warm stone representing structured AI developer workflows",
    publishedAt: "2026-10-04",
    updatedAt: "2026-10-08",
    readTime: "6 min read",
    featured: false,
    content: [
      {
        type: "paragraph",
        text: "The biggest productivity gain from AI tooling rarely comes from asking it to generate an entire app in one prompt. It comes from tightening the feedback loop around the parts of engineering you already understand.",
      },
      {
        type: "heading",
        level: 2,
        id: "best-use-cases",
        text: "Where AI Actually Earns Its Keep",
      },
      {
        type: "list",
        items: [
          "Stress-testing API contracts and edge cases before writing handlers.",
          "Drafting repetitive TypeScript interfaces, mock datasets, and validation schemas.",
          "Explaining unfamiliar error stacks or build tool warnings quickly.",
          "Reviewing accessibility labels, contrast issues, and responsive edge cases.",
        ],
      },
      {
        type: "callout",
        tone: "neutral",
        title: "Keep Ownership of the Fundamentals",
        text: "Always review generated queries, auth checks, and state lifecycles line by line. Fast code that you cannot explain under pressure becomes slow debugging later.",
      },
      {
        type: "quote",
        text: "Treat AI like a tireless pair programmer with instant recall—great at drafts and checks, still dependent on you for taste and correctness.",
      },
    ],
  },
  {
    id: "06",
    slug: "notes-on-debugging-slowing-down-and-learning-in-public",
    title: "Notes on Debugging, Slowing Down & Learning in Public",
    excerpt:
      "Why reading the error message properly, writing small notes, and shipping imperfect progress quietly outperforms chasing hype.",
    category: "Personal Learnings",
    tags: ["Learning", "Debugging", "Craft", "Notes"],
    coverImage: "/assets/images/thumbs/blog-debugging-notes.webp",
    coverAlt:
      "Minimal sunlit stone desk with an open grid notebook, espresso cup, fountain pen, and laptop edge",
    publishedAt: "2026-09-18",
    updatedAt: "2026-09-20",
    readTime: "4 min read",
    featured: false,
    content: [
      {
        type: "paragraph",
        text: "Most difficult bugs feel mysterious only until you slow down enough to verify your assumptions one by one. Half the time, the bug is living right inside the line you swore was impossible to break.",
      },
      {
        type: "heading",
        level: 2,
        id: "debugging-checklist",
        text: "A Short Checklist When Everything Breaks",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Read the entire error message once without skimming.",
          "Check whether the file, stylesheet, or environment variable is actually loaded.",
          "Reproduce the issue with the smallest possible input.",
          "Change one variable at a time so you know what actually fixed it.",
          "Write down the root cause in two sentences so future-you does not repeat it.",
        ],
      },
      {
        type: "paragraph",
        text: "Keeping this journal is part of that habit: fewer hot takes, more honest notes about what broke, what worked, and what made the interface feel calmer.",
      },
      {
        type: "quote",
        text: "Consistency is quieter than hype, and it usually outlasts it.",
      },
    ],
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
}

export function getFeaturedBlogPost(): BlogPost {
  return BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(currentSlug: string, limit = 3): BlogPost[] {
  const current = getBlogPostBySlug(currentSlug);
  const others = getAllBlogPosts().filter((post) => post.slug !== currentSlug);

  if (!current) return others.slice(0, limit);

  const sameCategory = others.filter((p) => p.category === current.category);
  const differentCategory = others.filter((p) => p.category !== current.category);

  return [...sameCategory, ...differentCategory].slice(0, limit);
}

export function getAdjacentBlogPosts(slug: string): {
  previous: BlogPost | null;
  next: BlogPost | null;
} {
  const all = getAllBlogPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) return { previous: null, next: null };

  return {
    previous: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}

export function formatBlogDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${isoDate}T00:00:00`));
}
