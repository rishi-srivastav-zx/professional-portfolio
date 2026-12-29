import { INITIAL_CMS_STATE } from "./cms/initialData";
import type { ProjectItem } from "../types/cms";

export type ProjectLoadSource = "api" | "seed-fallback" | "error";

export interface ProjectsLoadResult {
  items: ProjectItem[];
  source: ProjectLoadSource;
}

function getApiBaseUrl(): string | null {
  const base =
    process.env.BACKEND_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!base) return null;
  return base.replace(/\/+$/, "") + "/";
}

function isValidPublishedProject(value: unknown): value is ProjectItem {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.trim().length > 0 &&
    typeof candidate.slug === "string" &&
    candidate.slug.trim().length > 0 &&
    typeof candidate.title === "string" &&
    candidate.title.trim().length > 0 &&
    candidate.status === "published"
  );
}

function getSeedFallbackProjects(): ProjectItem[] {
  return INITIAL_CMS_STATE.projects
    .filter((p) => p.status === "published")
    .sort((a, b) => a.order - b.order);
}

/**
 * Fetches published projects from the backend CRM public API with ISR revalidation.
 *
 * Strictly distinguishes:
 * - Valid API response with empty array `[]` -> returns `{ items: [], source: "api" }`
 *   (NEVER resurrects outdated seed projects).
 * - Valid API response with rows -> filters strictly to `status === "published"` and returns them.
 * - API error / malformed payload -> returns `{ items: [], source: "error" }` in production
 *   (uses seed fallback ONLY when `NEXT_PUBLIC_API_URL` is unconfigured in local/static builds).
 */
export async function fetchPublishedProjectsResult(
  fetchImpl: typeof fetch = fetch,
): Promise<ProjectsLoadResult> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return {
      items: process.env.NODE_ENV === "production" ? getSeedFallbackProjects() : [],
      source: "seed-fallback",
    };
  }

  try {
    const res = await fetchImpl(new URL("api/crm/public/projects", apiBase), {
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      console.error(
        `[seo:projects] Public projects API returned HTTP ${res.status}`,
      );
      return { items: [], source: "error" };
    }

    const json = (await res.json()) as {
      success?: unknown;
      items?: unknown;
    };

    if (json.success === false || !Array.isArray(json.items)) {
      console.error("[seo:projects] Public projects API returned malformed payload");
      return { items: [], source: "error" };
    }

    const published = json.items
      .filter(isValidPublishedProject)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return { items: published, source: "api" };
  } catch (err) {
    console.error(
      "[seo:projects] Failed to fetch public projects:",
      err instanceof Error ? err.message : err,
    );
    return { items: [], source: "error" };
  }
}

export async function getPublishedProjectsServer(): Promise<ProjectItem[]> {
  const result = await fetchPublishedProjectsResult();
  return result.items;
}

export async function getPublishedProjectBySlugServer(
  slug: string,
): Promise<ProjectItem | null> {
  const projects = await getPublishedProjectsServer();
  return projects.find((p) => p.slug === slug) ?? null;
}
