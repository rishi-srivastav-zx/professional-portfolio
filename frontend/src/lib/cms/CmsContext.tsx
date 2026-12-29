"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { crmService } from "@/api/services/crm/crm.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import type {
  AboutContent,
  ActivityEntry,
  AdminBlogPost,
  AdminSectionId,
  ArchiveItem,
  CmsState,
  ContactContent,
  ExperienceItem,
  HeroContent,
  MediaAsset,
  NavigationContent,
  ProjectItem,
  SeoPageConfig,
  ServiceItem,
  SiteSettings,
  SkillItem,
  StatisticItem,
  TestimonialItem,
  ToastMessage,
} from "@/types/cms";
import { INITIAL_CMS_STATE } from "./initialData";

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function reorderList<T extends { id: string; order: number }>(
  items: T[],
  id: string,
  direction: "up" | "down",
): T[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((item) => item.id === id);
  if (idx === -1) return items;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sorted.length) return items;

  const swapped = [...sorted];
  [swapped[idx], swapped[targetIdx]] = [swapped[targetIdx], swapped[idx]];
  return swapped.map((item, i) => ({ ...item, order: i + 1 }));
}

export interface CmsContextValue {
  state: CmsState;
  activeSection: AdminSectionId;
  setActiveSection: (section: AdminSectionId) => void;
  previewOpen: boolean;
  setPreviewOpen: (open: boolean) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (title: string, description?: string, variant?: ToastMessage["variant"]) => void;

  // Singleton sections
  updateHero: (hero: HeroContent) => void;
  updateAbout: (about: AboutContent) => void;
  updateContact: (contact: ContactContent) => void;
  updateNavigation: (navigation: NavigationContent) => void;
  updateSettings: (settings: SiteSettings) => void;

  // Projects
  upsertProject: (project: Omit<ProjectItem, "id" | "order" | "updatedAt"> & { id?: string }) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  toggleProjectStatus: (id: string) => void;
  reorderProject: (id: string, direction: "up" | "down") => void;

  // Blogs (frontend CMS state only — backend API not yet implemented)
  upsertBlog: (blog: Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string }) => void;
  deleteBlog: (id: string) => void;
  duplicateBlog: (id: string) => void;
  toggleBlogStatus: (id: string) => void;
  toggleBlogFeatured: (id: string) => void;

  // Experience
  upsertExperience: (item: Omit<ExperienceItem, "id" | "order" | "updatedAt"> & { id?: string }) => void;
  deleteExperience: (id: string) => void;
  duplicateExperience: (id: string) => void;
  reorderExperience: (id: string, direction: "up" | "down") => void;

  // Services
  upsertService: (item: Omit<ServiceItem, "id" | "order" | "updatedAt"> & { id?: string }) => void;
  deleteService: (id: string) => void;
  duplicateService: (id: string) => void;
  toggleServiceVisibility: (id: string) => void;
  reorderService: (id: string, direction: "up" | "down") => void;

  // Skills
  upsertSkill: (item: Omit<SkillItem, "id" | "order"> & { id?: string }) => void;
  deleteSkill: (id: string) => void;
  toggleSkillVisibility: (id: string) => void;
  reorderSkill: (id: string, direction: "up" | "down") => void;

  // Statistics
  upsertStatistic: (item: Omit<StatisticItem, "id" | "order"> & { id?: string }) => void;
  deleteStatistic: (id: string) => void;
  reorderStatistic: (id: string, direction: "up" | "down") => void;

  // Testimonials
  upsertTestimonial: (item: Omit<TestimonialItem, "id" | "order" | "updatedAt"> & { id?: string }) => void;
  deleteTestimonial: (id: string) => void;
  duplicateTestimonial: (id: string) => void;
  toggleTestimonialVisibility: (id: string) => void;
  reorderTestimonial: (id: string, direction: "up" | "down") => void;

  // Archive
  upsertArchive: (item: Omit<ArchiveItem, "id" | "order" | "updatedAt"> & { id?: string }) => void;
  deleteArchive: (id: string) => void;
  toggleArchiveVisibility: (id: string) => void;
  reorderArchive: (id: string, direction: "up" | "down") => void;

  // SEO
  updateSeoPage: (page: SeoPageConfig) => void;

  // Media
  addMediaAsset: (asset: Omit<MediaAsset, "id" | "uploadedAt">) => void;
  updateMediaAlt: (id: string, altText: string) => void;
  deleteMediaAsset: (id: string) => void;

  // Reset
  resetDemoData: () => void;
}

const CmsContext = createContext<CmsContextValue | undefined>(undefined);

const ADMIN_SECTION_IDS: readonly AdminSectionId[] = [
  "overview",
  "hero",
  "about",
  "projects",
  "blogs",
  "queue",
  "live",
  "experience",
  "services",
  "skills",
  "statistics",
  "testimonials",
  "archive",
  "contact",
  "leads",
  "seo",
  "media",
  "navigation",
  "settings",
  "ai-overview",
  "ai-knowledge",
  "ai-documents",
  "ai-processing",
  "ai-playground",
  "ai-conversations",
  "ai-leads",
  "ai-analytics",
  "ai-settings",
];

function sectionFromPathname(pathname: string | null): AdminSectionId {
  if (!pathname) return "overview";
  const match = pathname.match(/^\/admin\/([^/]+)/);
  if (!match) return "overview";
  const slug = match[1] as AdminSectionId;
  return ADMIN_SECTION_IDS.includes(slug) ? slug : "overview";
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<CmsState>(INITIAL_CMS_STATE);
  const [activeSection, setActiveSectionState] = useState<AdminSectionId>(() =>
    sectionFromPathname(pathname),
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const fromUrl = sectionFromPathname(pathname);
    setActiveSectionState((prev) => (prev === fromUrl ? prev : fromUrl));
  }, [pathname]);

  const setActiveSection = useCallback(
    (section: AdminSectionId) => {
      setActiveSectionState(section);
      const target = section === "overview" ? "/admin" : `/admin/${section}`;
      if (pathname !== target) {
        router.push(target);
      }
    },
    [pathname, router],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastMessage["variant"] = "success") => {
      const id = createId("toast");
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  const pushActivity = useCallback(
    (
      prev: CmsState,
      action: string,
      target: string,
      section: AdminSectionId,
      type: ActivityEntry["type"],
    ): ActivityEntry[] => {
      const entry: ActivityEntry = {
        id: createId("act"),
        action,
        target,
        section,
        timestamp: nowIso(),
        type,
      };
      return [entry, ...prev.activity].slice(0, 20);
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  // Hydrate ONLY the 5 verified CRM sections from PostgreSQL on mount
  useEffect(() => {
    let active = true;
    crmService
      .bootstrap()
      .then((data) => {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          projects: data.projects,
          experience: data.experiences,
          services: data.services,
          testimonials: data.testimonials,
          ...(data.navigation ? { navigation: data.navigation } : {}),
        }));
      })
      .catch(() => {
        // Keep graceful initial state if backend is unreachable or unauthenticated
      });
    return () => {
      active = false;
    };
  }, []);

  // Singleton updaters
  const updateHero = useCallback(
    (hero: HeroContent) => {
      setState((prev) => ({
        ...prev,
        hero: { ...hero, updatedAt: nowIso() },
        activity: pushActivity(prev, "Updated hero content", "Hero Section", "hero", "update"),
      }));
      notify("Hero section saved", "Preview updated with your latest changes.");
    },
    [notify, pushActivity],
  );

  const updateAbout = useCallback(
    (about: AboutContent) => {
      setState((prev) => ({
        ...prev,
        about: { ...about, updatedAt: nowIso() },
        activity: pushActivity(prev, "Updated about section", "About Section", "about", "update"),
      }));
      notify("About section saved", "Changes are live in preview mode.");
    },
    [notify, pushActivity],
  );

  const updateContact = useCallback(
    (contact: ContactContent) => {
      setState((prev) => ({
        ...prev,
        contact: { ...contact, updatedAt: nowIso() },
        activity: pushActivity(prev, "Updated contact info", "Contact Information", "contact", "update"),
      }));
      notify("Contact information saved");
    },
    [notify, pushActivity],
  );

  const updateNavigation = useCallback(
    (navigation: NavigationContent) => {
      setState((prev) => ({
        ...prev,
        navigation: { ...navigation, updatedAt: nowIso() },
        activity: pushActivity(prev, "Updated navigation & footer", "Navigation & Footer", "navigation", "update"),
      }));
      void crmService
        .saveNavigation({
          brandName: navigation.brandName,
          headerLinks: navigation.headerLinks,
          footerDescription: navigation.footerDescription,
          footerLinks: navigation.footerLinks,
          socialLinks: navigation.socialLinks,
          copyrightText: navigation.copyrightText,
        })
        .then((saved) => {
          setState((prev) => ({ ...prev, navigation: saved }));
          notify("Navigation & footer saved", "Persisted to PostgreSQL.");
        })
        .catch((err) => {
          notify("Failed to save navigation", getErrorMessage(err), "error");
        });
    },
    [notify, pushActivity],
  );

  const updateSettings = useCallback(
    (settings: SiteSettings) => {
      setState((prev) => ({
        ...prev,
        settings: { ...settings, updatedAt: nowIso() },
        activity: pushActivity(prev, "Updated site settings", settings.siteName, "settings", "settings"),
      }));
      notify("Settings saved");
    },
    [notify, pushActivity],
  );

  // Projects CRUD (PostgreSQL-backed)
  const upsertProject = useCallback(
    (input: Omit<ProjectItem, "id" | "order" | "updatedAt"> & { id?: string }) => {
      const exists = Boolean(input.id) && state.projects.some((p) => p.id === input.id);
      if (exists && input.id) {
        void crmService
          .updateProject(input.id, {
            title: input.title,
            slug: input.slug,
            description: input.description,
            longDescription: input.longDescription,
            category: input.category,
            technologies: input.technologies,
            thumbnail: input.thumbnail,
            gallery: input.gallery,
            liveUrl: input.liveUrl,
            githubUrl: input.githubUrl,
            featured: input.featured,
            status: input.status,
          })
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              projects: prev.projects.map((p) => (p.id === saved.id ? saved : p)),
              activity: pushActivity(prev, "Updated project", saved.title, "projects", "update"),
            }));
            notify("Project updated", `${saved.title} saved to PostgreSQL.`);
          })
          .catch((err) => {
            notify("Failed to update project", getErrorMessage(err), "error");
          });
      } else {
        void crmService
          .createProject({
            ...input,
            order: state.projects.length + 1,
          })
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              projects: [...prev.projects, saved],
              activity: pushActivity(prev, "Created project", saved.title, "projects", "create"),
            }));
            notify("Project created", `${saved.title} saved to PostgreSQL.`);
          })
          .catch((err) => {
            notify("Failed to create project", getErrorMessage(err), "error");
          });
      }
    },
    [state.projects, notify, pushActivity],
  );

  const deleteProject = useCallback(
    (id: string) => {
      const target = state.projects.find((p) => p.id === id);
      void crmService
        .deleteProject(id)
        .then(() => {
          setState((prev) => ({
            ...prev,
            projects: prev.projects
              .filter((p) => p.id !== id)
              .map((p, i) => ({ ...p, order: i + 1 })),
            activity: target
              ? pushActivity(prev, "Deleted project", target.title, "projects", "delete")
              : prev.activity,
          }));
          notify("Project deleted", "Removed from PostgreSQL.", "info");
        })
        .catch((err) => {
          notify("Failed to delete project", getErrorMessage(err), "error");
        });
    },
    [state.projects, notify, pushActivity],
  );

  const duplicateProject = useCallback(
    (id: string) => {
      const source = state.projects.find((p) => p.id === id);
      if (!source) return;
      void crmService
        .createProject({
          title: `${source.title} (Copy)`,
          slug: `${source.slug}-copy-${Date.now().toString(36).slice(-4)}`,
          description: source.description,
          longDescription: source.longDescription,
          category: source.category,
          technologies: source.technologies,
          thumbnail: source.thumbnail,
          gallery: source.gallery,
          liveUrl: source.liveUrl,
          githubUrl: source.githubUrl,
          featured: false,
          status: "draft",
          order: state.projects.length + 1,
        })
        .then((copy) => {
          setState((prev) => ({
            ...prev,
            projects: [...prev.projects, copy],
            activity: pushActivity(prev, "Duplicated project", source.title, "projects", "create"),
          }));
          notify("Project duplicated", "Saved as draft in PostgreSQL.");
        })
        .catch((err) => {
          notify("Failed to duplicate project", getErrorMessage(err), "error");
        });
    },
    [state.projects, notify, pushActivity],
  );

  const toggleProjectStatus = useCallback(
    (id: string) => {
      const target = state.projects.find((p) => p.id === id);
      if (!target) return;
      const nextStatus = target.status === "published" ? "draft" : "published";
      void crmService
        .updateProject(id, { status: nextStatus })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            projects: prev.projects.map((p) => (p.id === saved.id ? saved : p)),
            activity: pushActivity(
              prev,
              nextStatus === "published" ? "Published project" : "Unpublished project",
              saved.title,
              "projects",
              "publish",
            ),
          }));
          notify("Project status updated", `Now ${nextStatus}.`);
        })
        .catch((err) => {
          notify("Failed to update status", getErrorMessage(err), "error");
        });
    },
    [state.projects, notify, pushActivity],
  );

  const reorderProject = useCallback(
    (id: string, direction: "up" | "down") => {
      const nextList = reorderList(state.projects, id, direction);
      setState((prev) => ({ ...prev, projects: nextList }));
      const changed = nextList.filter((item) => {
        const prevItem = state.projects.find((p) => p.id === item.id);
        return prevItem && prevItem.order !== item.order;
      });
      for (const item of changed) {
        void crmService.updateProject(item.id, { order: item.order }).catch(() => {
          notify("Order sync failed", "Could not persist project ordering.", "error");
        });
      }
    },
    [state.projects, notify],
  );

  // Blogs CRUD (temporary frontend CMS state)
  const upsertBlog = useCallback(
    (input: Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string }) => {
      setState((prev) => {
        const exists = Boolean(input.id) && prev.blogs.some((b) => b.id === input.id);
        const todayDate = nowIso().slice(0, 10);
        const nextId = exists
          ? (input.id as string)
          : String(
              prev.blogs.reduce((max, item) => {
                const n = Number.parseInt(item.id, 10);
                return Number.isFinite(n) && n > max ? n : max;
              }, 0) + 1,
            ).padStart(2, "0");

        const savedPost: AdminBlogPost = {
          ...input,
          id: nextId,
          updatedAt: todayDate,
        };

        const mapped = exists
          ? prev.blogs.map((b) => (b.id === nextId ? savedPost : b))
          : [savedPost, ...prev.blogs];

        // Enforce single featured blog at a time
        const blogs = savedPost.featured
          ? mapped.map((b) => (b.id === nextId ? b : { ...b, featured: false }))
          : mapped;

        return {
          ...prev,
          blogs,
          activity: pushActivity(
            prev,
            exists ? "Updated blog post" : "Created blog post",
            savedPost.title,
            "blogs",
            savedPost.status === "published" && !exists ? "publish" : exists ? "update" : "create",
          ),
        };
      });
      notify(
        input.id ? "Blog post updated" : "Blog post created",
        `${input.title} (in-memory CMS state)`,
      );
    },
    [notify, pushActivity],
  );

  const deleteBlog = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.blogs.find((b) => b.id === id);
        return {
          ...prev,
          blogs: prev.blogs.filter((b) => b.id !== id),
          activity: target
            ? pushActivity(prev, "Deleted blog post", target.title, "blogs", "delete")
            : prev.activity,
        };
      });
      notify("Blog post deleted", "Removed from frontend CMS state.", "info");
    },
    [notify, pushActivity],
  );

  const duplicateBlog = useCallback(
    (id: string) => {
      setState((prev) => {
        const source = prev.blogs.find((b) => b.id === id);
        if (!source) return prev;
        const existingSlugs = new Set(prev.blogs.map((b) => b.slug));
        let candidate = `${source.slug}-copy`;
        let counter = 2;
        while (existingSlugs.has(candidate)) {
          candidate = `${source.slug}-copy-${counter}`;
          counter += 1;
        }
        const nextNum =
          prev.blogs.reduce((max, item) => {
            const n = Number.parseInt(item.id, 10);
            return Number.isFinite(n) && n > max ? n : max;
          }, 0) + 1;
        const copy: AdminBlogPost = {
          ...source,
          id: String(nextNum).padStart(2, "0"),
          title: `${source.title} (Copy)`,
          slug: candidate,
          status: "draft",
          featured: false,
          updatedAt: nowIso().slice(0, 10),
          content: source.content.map((block) =>
            block.type === "list"
              ? { ...block, items: [...block.items] }
              : block.type === "paragraph" && block.link
                ? { ...block, link: { ...block.link } }
                : { ...block },
          ),
          tags: [...source.tags],
          seo: source.seo
            ? {
                ...source.seo,
                keywords: source.seo.keywords ? [...source.seo.keywords] : undefined,
              }
            : undefined,
        };
        return {
          ...prev,
          blogs: [copy, ...prev.blogs],
          activity: pushActivity(prev, "Duplicated blog post", source.title, "blogs", "create"),
        };
      });
      notify("Blog post duplicated", "Saved as a draft copy.");
    },
    [notify, pushActivity],
  );

  const toggleBlogStatus = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.blogs.find((b) => b.id === id);
        if (!target) return prev;
        const nextStatus = target.status === "published" ? "draft" : "published";
        return {
          ...prev,
          blogs: prev.blogs.map((b) =>
            b.id === id ? { ...b, status: nextStatus, updatedAt: nowIso().slice(0, 10) } : b,
          ),
          activity: pushActivity(
            prev,
            nextStatus === "published" ? "Published blog post" : "Moved blog to draft",
            target.title,
            "blogs",
            "publish",
          ),
        };
      });
      notify("Blog status updated");
    },
    [notify, pushActivity],
  );

  const toggleBlogFeatured = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.blogs.find((b) => b.id === id);
        if (!target) return prev;
        const nextFeatured = !target.featured;
        return {
          ...prev,
          blogs: prev.blogs.map((b) =>
            b.id === id
              ? { ...b, featured: nextFeatured, updatedAt: nowIso().slice(0, 10) }
              : nextFeatured
                ? { ...b, featured: false }
                : b,
          ),
          activity: pushActivity(
            prev,
            nextFeatured ? "Set featured blog" : "Removed featured blog",
            target.title,
            "blogs",
            "update",
          ),
        };
      });
      notify("Featured blog updated", "Only one article can be featured at a time.");
    },
    [notify, pushActivity],
  );

  // Experience CRUD (PostgreSQL-backed)
  const upsertExperience = useCallback(
    (input: Omit<ExperienceItem, "id" | "order" | "updatedAt"> & { id?: string }) => {
      const exists = Boolean(input.id) && state.experience.some((e) => e.id === input.id);
      if (exists && input.id) {
        void crmService
          .updateExperience(input.id, input)
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              experience: prev.experience.map((e) => (e.id === saved.id ? saved : e)),
              activity: pushActivity(prev, "Updated experience", saved.title, "experience", "update"),
            }));
            notify("Experience updated", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to update experience", getErrorMessage(err), "error"));
      } else {
        void crmService
          .createExperience({ ...input, order: state.experience.length + 1 })
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              experience: [...prev.experience, saved],
              activity: pushActivity(prev, "Added experience", saved.title, "experience", "create"),
            }));
            notify("Experience added", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to add experience", getErrorMessage(err), "error"));
      }
    },
    [state.experience, notify, pushActivity],
  );

  const deleteExperience = useCallback(
    (id: string) => {
      const target = state.experience.find((e) => e.id === id);
      void crmService
        .deleteExperience(id)
        .then(() => {
          setState((prev) => ({
            ...prev,
            experience: prev.experience
              .filter((e) => e.id !== id)
              .map((e, i) => ({ ...e, order: i + 1, number: String(i + 1).padStart(2, "0") })),
            activity: target
              ? pushActivity(prev, "Deleted experience", target.title, "experience", "delete")
              : prev.activity,
          }));
          notify("Experience removed", "Deleted from PostgreSQL.", "info");
        })
        .catch((err) => notify("Failed to delete experience", getErrorMessage(err), "error"));
    },
    [state.experience, notify, pushActivity],
  );

  const duplicateExperience = useCallback(
    (id: string) => {
      const source = state.experience.find((e) => e.id === id);
      if (!source) return;
      const nextOrder = state.experience.length + 1;
      void crmService
        .createExperience({
          number: String(nextOrder).padStart(2, "0"),
          organization: source.organization,
          title: `${source.title} (Copy)`,
          year: source.year,
          backgroundImage: source.backgroundImage,
          isCurrent: false,
          order: nextOrder,
        })
        .then((copy) => {
          setState((prev) => ({
            ...prev,
            experience: [...prev.experience, copy],
            activity: pushActivity(prev, "Duplicated experience", source.title, "experience", "create"),
          }));
          notify("Experience duplicated", "Saved to PostgreSQL.");
        })
        .catch((err) => notify("Failed to duplicate experience", getErrorMessage(err), "error"));
    },
    [state.experience, notify, pushActivity],
  );

  const reorderExperience = useCallback(
    (id: string, direction: "up" | "down") => {
      const nextList = reorderList(state.experience, id, direction).map((e, i) => ({
        ...e,
        number: String(i + 1).padStart(2, "0"),
      }));
      setState((prev) => ({ ...prev, experience: nextList }));
      const changed = nextList.filter((item) => {
        const prevItem = state.experience.find((e) => e.id === item.id);
        return prevItem && (prevItem.order !== item.order || prevItem.number !== item.number);
      });
      for (const item of changed) {
        void crmService
          .updateExperience(item.id, { order: item.order, number: item.number })
          .catch(() => {
            notify("Order sync failed", "Could not persist experience ordering.", "error");
          });
      }
    },
    [state.experience, notify],
  );

  // Services CRUD (PostgreSQL-backed)
  const upsertService = useCallback(
    (input: Omit<ServiceItem, "id" | "order" | "updatedAt"> & { id?: string }) => {
      const exists = Boolean(input.id) && state.services.some((s) => s.id === input.id);
      if (exists && input.id) {
        void crmService
          .updateService(input.id, input)
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              services: prev.services.map((s) => (s.id === saved.id ? saved : s)),
              activity: pushActivity(prev, "Updated service", saved.title, "services", "update"),
            }));
            notify("Service updated", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to update service", getErrorMessage(err), "error"));
      } else {
        void crmService
          .createService({ ...input, order: state.services.length + 1 })
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              services: [...prev.services, saved],
              activity: pushActivity(prev, "Created service", saved.title, "services", "create"),
            }));
            notify("Service added", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to add service", getErrorMessage(err), "error"));
      }
    },
    [state.services, notify, pushActivity],
  );

  const deleteService = useCallback(
    (id: string) => {
      const target = state.services.find((s) => s.id === id);
      void crmService
        .deleteService(id)
        .then(() => {
          setState((prev) => ({
            ...prev,
            services: prev.services
              .filter((s) => s.id !== id)
              .map((s, i) => ({ ...s, order: i + 1, number: String(i + 1).padStart(2, "0") })),
            activity: target
              ? pushActivity(prev, "Deleted service", target.title, "services", "delete")
              : prev.activity,
          }));
          notify("Service deleted", "Removed from PostgreSQL.", "info");
        })
        .catch((err) => notify("Failed to delete service", getErrorMessage(err), "error"));
    },
    [state.services, notify, pushActivity],
  );

  const toggleServiceVisibility = useCallback(
    (id: string) => {
      const target = state.services.find((s) => s.id === id);
      if (!target) return;
      void crmService
        .updateService(id, { visible: !target.visible })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            services: prev.services.map((s) => (s.id === saved.id ? saved : s)),
          }));
        })
        .catch((err) => notify("Failed to update visibility", getErrorMessage(err), "error"));
    },
    [state.services, notify],
  );

  const duplicateService = useCallback(
    (id: string) => {
      const source = state.services.find((s) => s.id === id);
      if (!source) return;
      const nextOrder = state.services.length + 1;
      void crmService
        .createService({
          number: String(nextOrder).padStart(2, "0"),
          title: `${source.title} (Copy)`,
          description: source.description,
          icon: source.icon,
          thumbnail: source.thumbnail,
          thumbAlt: source.thumbAlt,
          alignRight: source.alignRight,
          features: source.features,
          visible: false,
          order: nextOrder,
        })
        .then((copy) => {
          setState((prev) => ({
            ...prev,
            services: [...prev.services, copy],
            activity: pushActivity(prev, "Duplicated service", source.title, "services", "create"),
          }));
          notify("Service duplicated", "Saved to PostgreSQL as hidden.");
        })
        .catch((err) => notify("Failed to duplicate service", getErrorMessage(err), "error"));
    },
    [state.services, notify, pushActivity],
  );

  const reorderService = useCallback(
    (id: string, direction: "up" | "down") => {
      const nextList = reorderList(state.services, id, direction).map((s, i) => ({
        ...s,
        number: String(i + 1).padStart(2, "0"),
      }));
      setState((prev) => ({ ...prev, services: nextList }));
      const changed = nextList.filter((item) => {
        const prevItem = state.services.find((s) => s.id === item.id);
        return prevItem && (prevItem.order !== item.order || prevItem.number !== item.number);
      });
      for (const item of changed) {
        void crmService
          .updateService(item.id, { order: item.order, number: item.number })
          .catch(() => {
            notify("Order sync failed", "Could not persist service ordering.", "error");
          });
      }
    },
    [state.services, notify],
  );

  // Skills CRUD
  const upsertSkill = useCallback(
    (input: Omit<SkillItem, "id" | "order"> & { id?: string }) => {
      setState((prev) => {
        const exists = input.id && prev.skills.some((s) => s.id === input.id);
        const skills = exists
          ? prev.skills.map((s) => (s.id === input.id ? { ...s, ...input, id: s.id } : s))
          : [...prev.skills, { ...input, id: createId("sk"), order: prev.skills.length + 1 }];
        return {
          ...prev,
          skills,
          activity: pushActivity(
            prev,
            exists ? "Updated skill" : "Added skill",
            input.name,
            "skills",
            exists ? "update" : "create",
          ),
        };
      });
      notify(input.id ? "Skill updated" : "Skill added");
    },
    [notify, pushActivity],
  );

  const deleteSkill = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        skills: prev.skills.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 })),
      }));
      notify("Skill deleted", undefined, "info");
    },
    [notify],
  );

  const toggleSkillVisibility = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    }));
  }, []);

  const reorderSkill = useCallback((id: string, direction: "up" | "down") => {
    setState((prev) => ({
      ...prev,
      skills: reorderList(prev.skills, id, direction),
    }));
  }, []);

  // Statistics CRUD
  const upsertStatistic = useCallback(
    (input: Omit<StatisticItem, "id" | "order"> & { id?: string }) => {
      setState((prev) => {
        const exists = input.id && prev.statistics.some((s) => s.id === input.id);
        const statistics = exists
          ? prev.statistics.map((s) => (s.id === input.id ? { ...s, ...input, id: s.id } : s))
          : [
              ...prev.statistics,
              { ...input, id: createId("stat"), order: prev.statistics.length + 1 },
            ];
        return {
          ...prev,
          statistics,
          activity: pushActivity(
            prev,
            exists ? "Updated statistic" : "Added statistic",
            input.title,
            "statistics",
            exists ? "update" : "create",
          ),
        };
      });
      notify(input.id ? "Statistic updated" : "Statistic added");
    },
    [notify, pushActivity],
  );

  const deleteStatistic = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        statistics: prev.statistics
          .filter((s) => s.id !== id)
          .map((s, i) => ({ ...s, order: i + 1 })),
      }));
      notify("Statistic removed", undefined, "info");
    },
    [notify],
  );

  const reorderStatistic = useCallback((id: string, direction: "up" | "down") => {
    setState((prev) => ({
      ...prev,
      statistics: reorderList(prev.statistics, id, direction),
    }));
  }, []);

  // Testimonials CRUD (PostgreSQL-backed)
  const upsertTestimonial = useCallback(
    (input: Omit<TestimonialItem, "id" | "order" | "updatedAt"> & { id?: string }) => {
      const exists = Boolean(input.id) && state.testimonials.some((t) => t.id === input.id);
      if (exists && input.id) {
        void crmService
          .updateTestimonial(input.id, input)
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              testimonials: prev.testimonials.map((t) => (t.id === saved.id ? saved : t)),
              activity: pushActivity(prev, "Updated testimonial", saved.clientName, "testimonials", "update"),
            }));
            notify("Testimonial updated", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to update testimonial", getErrorMessage(err), "error"));
      } else {
        void crmService
          .createTestimonial({ ...input, order: state.testimonials.length + 1 })
          .then((saved) => {
            setState((prev) => ({
              ...prev,
              testimonials: [...prev.testimonials, saved],
              activity: pushActivity(prev, "Added testimonial", saved.clientName, "testimonials", "create"),
            }));
            notify("Testimonial added", "Saved to PostgreSQL.");
          })
          .catch((err) => notify("Failed to add testimonial", getErrorMessage(err), "error"));
      }
    },
    [state.testimonials, notify, pushActivity],
  );

  const deleteTestimonial = useCallback(
    (id: string) => {
      void crmService
        .deleteTestimonial(id)
        .then(() => {
          setState((prev) => ({
            ...prev,
            testimonials: prev.testimonials
              .filter((t) => t.id !== id)
              .map((t, i) => ({ ...t, order: i + 1 })),
          }));
          notify("Testimonial deleted", "Removed from PostgreSQL.", "info");
        })
        .catch((err) => notify("Failed to delete testimonial", getErrorMessage(err), "error"));
    },
    [notify],
  );

  const toggleTestimonialVisibility = useCallback(
    (id: string) => {
      const target = state.testimonials.find((t) => t.id === id);
      if (!target) return;
      void crmService
        .updateTestimonial(id, { visible: !target.visible })
        .then((saved) => {
          setState((prev) => ({
            ...prev,
            testimonials: prev.testimonials.map((t) => (t.id === saved.id ? saved : t)),
          }));
        })
        .catch((err) => notify("Failed to update visibility", getErrorMessage(err), "error"));
    },
    [state.testimonials, notify],
  );

  const duplicateTestimonial = useCallback(
    (id: string) => {
      const source = state.testimonials.find((t) => t.id === id);
      if (!source) return;
      void crmService
        .createTestimonial({
          clientName: `${source.clientName} (Copy)`,
          company: source.company,
          role: source.role,
          avatar: source.avatar,
          videoUrl: source.videoUrl,
          quote: source.quote,
          rating: source.rating,
          visible: false,
          order: state.testimonials.length + 1,
        })
        .then((copy) => {
          setState((prev) => ({
            ...prev,
            testimonials: [...prev.testimonials, copy],
            activity: pushActivity(prev, "Duplicated testimonial", source.clientName, "testimonials", "create"),
          }));
          notify("Testimonial duplicated", "Saved to PostgreSQL as hidden.");
        })
        .catch((err) => notify("Failed to duplicate testimonial", getErrorMessage(err), "error"));
    },
    [state.testimonials, notify, pushActivity],
  );

  const reorderTestimonial = useCallback(
    (id: string, direction: "up" | "down") => {
      const nextList = reorderList(state.testimonials, id, direction);
      setState((prev) => ({ ...prev, testimonials: nextList }));
      const changed = nextList.filter((item) => {
        const prevItem = state.testimonials.find((t) => t.id === item.id);
        return prevItem && prevItem.order !== item.order;
      });
      for (const item of changed) {
        void crmService.updateTestimonial(item.id, { order: item.order }).catch(() => {
          notify("Order sync failed", "Could not persist testimonial ordering.", "error");
        });
      }
    },
    [state.testimonials, notify],
  );

  // Archive CRUD
  const upsertArchive = useCallback(
    (input: Omit<ArchiveItem, "id" | "order" | "updatedAt"> & { id?: string }) => {
      setState((prev) => {
        const exists = input.id && prev.archive.some((a) => a.id === input.id);
        const archive = exists
          ? prev.archive.map((a) =>
              a.id === input.id ? { ...a, ...input, id: a.id, updatedAt: nowIso() } : a,
            )
          : [
              ...prev.archive,
              {
                ...input,
                id: createId("arc"),
                order: prev.archive.length + 1,
                updatedAt: nowIso(),
              },
            ];
        return {
          ...prev,
          archive,
          activity: pushActivity(
            prev,
            exists ? "Updated archive item" : "Added archive item",
            input.title,
            "archive",
            exists ? "update" : "create",
          ),
        };
      });
      notify(input.id ? "Archive item updated" : "Archive item added");
    },
    [notify, pushActivity],
  );

  const deleteArchive = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        archive: prev.archive.filter((a) => a.id !== id).map((a, i) => ({ ...a, order: i + 1 })),
      }));
      notify("Archive item removed", undefined, "info");
    },
    [notify],
  );

  const toggleArchiveVisibility = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      archive: prev.archive.map((a) =>
        a.id === id ? { ...a, visible: !a.visible, updatedAt: nowIso() } : a,
      ),
    }));
  }, []);

  const reorderArchive = useCallback((id: string, direction: "up" | "down") => {
    setState((prev) => ({
      ...prev,
      archive: reorderList(prev.archive, id, direction),
    }));
  }, []);

  // SEO
  const updateSeoPage = useCallback(
    (page: SeoPageConfig) => {
      setState((prev) => ({
        ...prev,
        seoPages: prev.seoPages.map((p) =>
          p.id === page.id ? { ...page, updatedAt: nowIso() } : p,
        ),
        activity: pushActivity(prev, "Updated SEO metadata", `${page.pageName} (${page.path})`, "seo", "update"),
      }));
      notify("SEO settings saved", `${page.pageName} metadata updated.`);
    },
    [notify, pushActivity],
  );

  // Media
  const addMediaAsset = useCallback(
    (asset: Omit<MediaAsset, "id" | "uploadedAt">) => {
      setState((prev) => ({
        ...prev,
        media: [{ ...asset, id: createId("med"), uploadedAt: nowIso() }, ...prev.media],
        activity: pushActivity(prev, "Added media asset", asset.fileName, "media", "create"),
      }));
      notify("Media asset added", asset.fileName);
    },
    [notify, pushActivity],
  );

  const updateMediaAlt = useCallback(
    (id: string, altText: string) => {
      setState((prev) => ({
        ...prev,
        media: prev.media.map((m) => (m.id === id ? { ...m, altText } : m)),
      }));
      notify("Alt text updated");
    },
    [notify],
  );

  const deleteMediaAsset = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.media.find((m) => m.id === id);
        return {
          ...prev,
          media: prev.media.filter((m) => m.id !== id),
          activity: target
            ? pushActivity(prev, "Deleted media asset", target.fileName, "media", "delete")
            : prev.activity,
        };
      });
      notify("Media asset removed", undefined, "info");
    },
    [notify, pushActivity],
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_CMS_STATE);
    notify("Demo data restored", "All sections reset to initial portfolio content.", "info");
  }, [notify]);

  const value = useMemo<CmsContextValue>(
    () => ({
      state,
      activeSection,
      setActiveSection,
      previewOpen,
      setPreviewOpen,
      theme,
      toggleTheme,
      toasts,
      dismissToast,
      notify,
      updateHero,
      updateAbout,
      updateContact,
      updateNavigation,
      updateSettings,
      upsertProject,
      deleteProject,
      duplicateProject,
      toggleProjectStatus,
      reorderProject,
      upsertBlog,
      deleteBlog,
      duplicateBlog,
      toggleBlogStatus,
      toggleBlogFeatured,
      upsertExperience,
      deleteExperience,
      duplicateExperience,
      reorderExperience,
      upsertService,
      deleteService,
      duplicateService,
      toggleServiceVisibility,
      reorderService,
      upsertSkill,
      deleteSkill,
      toggleSkillVisibility,
      reorderSkill,
      upsertStatistic,
      deleteStatistic,
      reorderStatistic,
      upsertTestimonial,
      deleteTestimonial,
      duplicateTestimonial,
      toggleTestimonialVisibility,
      reorderTestimonial,
      upsertArchive,
      deleteArchive,
      toggleArchiveVisibility,
      reorderArchive,
      updateSeoPage,
      addMediaAsset,
      updateMediaAlt,
      deleteMediaAsset,
      resetDemoData,
    }),
    [
      state,
      activeSection,
      previewOpen,
      theme,
      toasts,
      dismissToast,
      notify,
      toggleTheme,
      updateHero,
      updateAbout,
      updateContact,
      updateNavigation,
      updateSettings,
      upsertProject,
      deleteProject,
      duplicateProject,
      toggleProjectStatus,
      reorderProject,
      upsertBlog,
      deleteBlog,
      duplicateBlog,
      toggleBlogStatus,
      toggleBlogFeatured,
      upsertExperience,
      deleteExperience,
      duplicateExperience,
      reorderExperience,
      upsertService,
      deleteService,
      duplicateService,
      toggleServiceVisibility,
      reorderService,
      upsertSkill,
      deleteSkill,
      toggleSkillVisibility,
      reorderSkill,
      upsertStatistic,
      deleteStatistic,
      reorderStatistic,
      upsertTestimonial,
      deleteTestimonial,
      duplicateTestimonial,
      toggleTestimonialVisibility,
      reorderTestimonial,
      upsertArchive,
      deleteArchive,
      toggleArchiveVisibility,
      reorderArchive,
      updateSeoPage,
      addMediaAsset,
      updateMediaAlt,
      deleteMediaAsset,
      resetDemoData,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used within a CmsProvider");
  }
  return ctx;
}
