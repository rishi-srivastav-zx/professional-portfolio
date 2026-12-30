"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Edit3,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  contentService,
  type ContentLifecycleStatus,
  type ContentRecord,
} from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { PROFILE } from "@/lib";
import { formatBlogDate } from "@/lib/blog";
import { useCms } from "@/lib/cms";
import type { AdminBlogPost, ContentStatus } from "@/types/cms";
import { ConfirmDialog, EmptyState } from "../AdminPrimitives";
import { BlogEditor, type BlogDraftState } from "./BlogEditor";
import { BlogPreviewModal } from "./BlogPreviewModal";
import { BLOG_EDITOR_CATEGORIES, createEmptyBlogDraft } from "./blogUtils";

const PAGE_SIZE = 6;

interface ManagedBlogPost extends AdminBlogPost {
  lifecycleStatus: ContentLifecycleStatus;
  featuredImageFileId: string | null;
}

function recordToManagedPost(record: ContentRecord): ManagedBlogPost {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    excerpt: record.excerpt,
    category: record.category as AdminBlogPost["category"],
    tags: record.tags ?? [],
    coverImage: record.featuredImage || "/assets/images/thumbs/service-fullstack-bright.webp",
    coverAlt: record.featuredAlt || record.title,
    publishedAt: record.publishedAt ?? record.createdAt,
    updatedAt: record.updatedAt,
    readTime: record.readTime || "3 min read",
    featured: Boolean(record.featured),
    content: Array.isArray(record.content) ? record.content : [],
    status: record.status === "LIVE" ? "published" : "draft",
    lifecycleStatus: record.status,
    author: {
      name: record.author || PROFILE.fullName,
      role: PROFILE.shortRole,
      bio: "",
    },
    featuredImageFileId: record.featuredImageFileId,
    seo: {
      seoTitle: record.metaTitle ?? undefined,
      metaDescription: record.metaDescription ?? undefined,
      keywords: record.keywords ?? [],
      canonicalUrl: record.canonicalUrl ?? undefined,
    },
  };
}

export function BlogsManager() {
  const { notify } = useCms();

  const [posts, setPosts] = useState<ManagedBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [mode, setMode] = useState<"list" | "editor">("list");
  const [editingDraft, setEditingDraft] = useState<BlogDraftState | null>(null);
  const [previewPost, setPreviewPost] = useState<ManagedBlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedBlogPost | null>(null);
  const [isReloading, setIsReloading] = useState(false);

  // Filters & Pagination
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured" | "standard">("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const fetchPosts = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const res = await contentService.list({
        page: 1,
        limit: 100,
        status: "ALL",
        sort: "newest",
      });
      setPosts(res.items.map(recordToManagedPost));
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPosts(true);
  }, [fetchPosts]);

  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((b) => b.lifecycleStatus === "LIVE").length;
    const drafts = posts.filter((b) => b.lifecycleStatus !== "LIVE").length;
    const featured = posts.filter((b) => b.featured).length;
    return { total, published, drafts, featured };
  }, [posts]);

  const categoryOptions = useMemo(() => {
    const merged = new Set<string>(BLOG_EDITOR_CATEGORIES);
    for (const p of posts) {
      if (p.category) merged.add(p.category);
    }
    return Array.from(merged);
  }, [posts]);

  const allTags = useMemo(
    () => Array.from(new Set(posts.flatMap((b) => b.tags))).sort(),
    [posts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (categoryFilter !== "all" && post.category !== categoryFilter) return false;
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      if (featuredFilter === "featured" && !post.featured) return false;
      if (featuredFilter === "standard" && post.featured) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      const aTime = new Date(a.publishedAt).getTime();
      const bTime = new Date(b.publishedAt).getTime();
      return sortBy === "newest" ? bTime - aTime : aTime - bTime;
    });
  }, [posts, query, categoryFilter, statusFilter, featuredFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreate = () => {
    setEditingDraft(createEmptyBlogDraft());
    setMode("editor");
  };

  const openEdit = (post: ManagedBlogPost) => {
    setEditingDraft({
      ...post,
      tags: [...post.tags],
      content: post.content.map((b) =>
        b.type === "list"
          ? { ...b, items: [...b.items] }
          : b.type === "paragraph" && b.link
            ? { ...b, link: { ...b.link } }
            : { ...b },
      ),
      seo: post.seo
        ? { ...post.seo, keywords: post.seo.keywords ? [...post.seo.keywords] : [] }
        : undefined,
    });
    setMode("editor");
  };

  const handleSaveDraft = async (draft: Omit<AdminBlogPost, "id" | "updatedAt"> & { id?: string }) => {
    const existing = draft.id ? posts.find((p) => p.id === draft.id) : undefined;
    const basePayload = {
      title: draft.title.trim(),
      slug: draft.slug.trim(),
      excerpt: draft.excerpt.trim(),
      content: draft.content,
      category: draft.category,
      tags: draft.tags,
      author: draft.author?.name?.trim() || existing?.author?.name || PROFILE.fullName,
      featuredImage: draft.coverImage.trim(),
      featuredAlt: draft.coverAlt.trim() || draft.title.trim(),
      readTime: draft.readTime,
      featured: draft.featured,
      metaTitle: draft.seo?.seoTitle?.trim() || null,
      metaDescription: draft.seo?.metaDescription?.trim() || null,
      keywords: draft.seo?.keywords ?? [],
      canonicalUrl: draft.seo?.canonicalUrl?.trim() || null,
    };

    try {
      if (draft.id) {
        let updated = await contentService.update(draft.id, basePayload);
        if (draft.status === "published" && updated.status !== "LIVE") {
          updated = await contentService.publish(updated.id);
        } else if (draft.status === "draft" && updated.status === "LIVE") {
          await contentService.bulkStatus([updated.id], "DRAFT");
          updated = { ...updated, status: "DRAFT" };
        }
        const mapped = recordToManagedPost(updated);
        setPosts((prev) => prev.map((p) => (p.id === mapped.id ? mapped : p)));
        notify("Blog updated", `"${mapped.title}" saved to PostgreSQL.`);
      } else {
        let created = await contentService.create({
          ...basePayload,
          status: "DRAFT",
        });
        if (draft.status === "published") {
          created = await contentService.publish(created.id);
        }
        const mapped = recordToManagedPost(created);
        setPosts((prev) => [mapped, ...prev]);
        notify("Blog created", `"${mapped.title}" saved to PostgreSQL.`);
      }
      setEditingDraft(null);
      setMode("list");
    } catch (err) {
      notify("Save failed", getErrorMessage(err), "error");
    }
  };

  const handleToggleStatus = async (post: ManagedBlogPost) => {
    setBusyId(post.id);
    try {
      if (post.lifecycleStatus === "LIVE") {
        await contentService.bulkStatus([post.id], "DRAFT");
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? { ...p, status: "draft", lifecycleStatus: "DRAFT" }
              : p,
          ),
        );
        notify("Moved to Draft", `"${post.title}" is now hidden from the live blog.`, "info");
      } else {
        const updated = await contentService.publish(post.id);
        const mapped = recordToManagedPost(updated);
        setPosts((prev) => prev.map((p) => (p.id === mapped.id ? mapped : p)));
        notify("Blog published", `"${post.title}" is now live!`);
      }
    } catch (err) {
      notify("Status update failed", getErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (post: ManagedBlogPost) => {
    setBusyId(post.id);
    try {
      const updated = await contentService.update(post.id, {
        featured: !post.featured,
      });
      const mapped = recordToManagedPost(updated);
      setPosts((prev) => prev.map((p) => (p.id === mapped.id ? mapped : p)));
      notify(
        mapped.featured ? "Marked as Featured" : "Removed from Featured",
        mapped.title,
        "info",
      );
    } catch (err) {
      notify("Update failed", getErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: ManagedBlogPost) => {
    setBusyId(post.id);
    try {
      await contentService.remove(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setDeleteTarget(null);
      notify("Blog deleted", `Removed "${post.title}" from PostgreSQL.`, "info");
    } catch (err) {
      notify("Delete failed", getErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  if (mode === "editor" && editingDraft) {
    const existingSlugs = posts
      .filter((b) => b.id !== editingDraft.id)
      .map((b) => b.slug);

    return (
      <BlogEditor
        initialDraft={editingDraft}
        existingSlugs={existingSlugs}
        allTags={allTags}
        isEditing={Boolean(editingDraft.id)}
        onSave={(draft) => void handleSaveDraft(draft)}
        onCancel={() => {
          setEditingDraft(null);
          setMode("list");
        }}
      />
    );
  }

  const handleReload = async () => {
    if (isReloading) return;
    setIsReloading(true);
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setFeaturedFilter("all");
    setSortBy("newest");
    setPage(1);
    setPreviewPost(null);
    await fetchPosts(false);
    setIsReloading(false);
    notify("Blog list reloaded", "Synced latest articles from PostgreSQL.", "info");
  };

  return (
    <div className="cms-stack" style={{ gap: 18 }}>
      {/* Header */}
      <div className="cms-page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="cms-page-title">Blog Management</h1>
          <p className="cms-page-desc">
            Create, edit, publish, preview, and organize structured articles backed by PostgreSQL (<code>/api/content</code>).
          </p>
        </div>
        <div className="cms-row" style={{ gap: 8 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            onClick={() => void handleReload()}
            disabled={isReloading || loading}
            title="Reload Blog Management view"
            aria-label="Reload Blog Management view"
          >
            <RefreshCw
              size={14}
              className={isReloading || loading ? "cms-spin" : undefined}
            />
            {isReloading ? "Reloading..." : "Reload"}
          </button>
          <button type="button" className="cms-btn cms-btn-primary" onClick={openCreate}>
            <Plus size={15} /> Create New Blog
          </button>
        </div>
      </div>

      {/* Live DB status notice */}
      <div className="cms-blog-notice">
        <Database size={15} style={{ flexShrink: 0, color: "var(--cms-success)" }} />
        <span>
          <strong>Connected to PostgreSQL:</strong> All changes save immediately via <code>/api/content</code> and sync directly with your live blog.
        </span>
      </div>

      {/* Statistics */}
      <div className="cms-grid cms-grid-4" style={{ gap: 12 }}>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Total Blogs</span>
          <strong className="cms-blog-stat-value">{stats.total}</strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Published Blogs</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-success)" }}>
            {stats.published}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Draft / Queue</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-warning)" }}>
            {stats.drafts}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Featured Blogs</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-info)" }}>
            {stats.featured}
          </strong>
        </div>
      </div>

      {/* Category Quick Filters */}
      <div className="cms-card" style={{ padding: "12px 16px" }}>
        <div className="cms-row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--cms-text-secondary)", marginRight: 4 }}>
            Categories:
          </span>
          <button
            type="button"
            className={`cms-btn cms-btn-sm ${categoryFilter === "all" ? "cms-btn-primary" : "cms-btn-secondary"}`}
            onClick={() => {
              setCategoryFilter("all");
              setPage(1);
            }}
          >
            All ({posts.length})
          </button>
          {categoryOptions.map((category) => {
            const count = posts.filter((b) => b.category === category).length;
            return (
              <button
                key={category}
                type="button"
                className={`cms-btn cms-btn-sm ${categoryFilter === category ? "cms-btn-primary" : "cms-btn-secondary"}`}
                onClick={() => {
                  setCategoryFilter(category);
                  setPage(1);
                }}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Card */}
      <div className="cms-card">
        <div className="cms-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 210, maxWidth: 340 }}>
            <Search
              size={14}
              style={{ position: "absolute", left: 10, top: 12, color: "var(--cms-text-muted)" }}
            />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, slug, or tag..."
            />
          </div>

          <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
            <select
              className="cms-select"
              style={{ width: 140 }}
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | ContentStatus);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft / Queue</option>
            </select>

            <select
              className="cms-select"
              style={{ width: 150 }}
              aria-label="Filter by featured"
              value={featuredFilter}
              onChange={(e) => {
                setFeaturedFilter(e.target.value as "all" | "featured" | "standard");
                setPage(1);
              }}
            >
              <option value="all">All posts</option>
              <option value="featured">Featured only</option>
              <option value="standard">Non-featured</option>
            </select>

            <select
              className="cms-select"
              style={{ width: 145 }}
              aria-label="Sort blogs"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "newest" | "oldest");
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {loadError ? (
          <div style={{ padding: 24, color: "var(--cms-danger)", fontSize: 13.5 }}>
            <strong>Unable to load blogs from backend:</strong> {loadError}
          </div>
        ) : loading ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--cms-text-muted)", fontSize: 13.5 }}>
            Loading blogs from PostgreSQL...
          </div>
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={<FileText size={20} />}
            title="No matching blog posts"
            description="Try adjusting your search or filter criteria, or create a new blog article."
            actionLabel="Create New Blog"
            onAction={openCreate}
          />
        ) : (
          <>
            <div className="cms-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th>Featured</th>
                    <th>Published</th>
                    <th>Updated</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((post) => {
                    const rowBusy = busyId === post.id;
                    return (
                      <tr key={post.id} style={{ opacity: rowBusy ? 0.65 : 1 }}>
                        <td>
                          <div className="cms-row" style={{ gap: 10, minWidth: 220 }}>
                            <img
                              src={post.coverImage}
                              alt={post.coverAlt}
                              style={{
                                width: 56,
                                height: 36,
                                borderRadius: 6,
                                objectFit: "cover",
                                border: "1px solid var(--cms-border)",
                                flexShrink: 0,
                              }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontWeight: 600,
                                  fontSize: 13,
                                  color: "var(--cms-text)",
                                  maxWidth: 240,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                                title={post.title}
                              >
                                {post.title}
                              </div>
                              <div style={{ fontSize: 11.5, color: "var(--cms-text-muted)" }}>
                                {post.readTime} · {post.content.length} blocks
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="cms-badge cms-badge-neutral">{post.category}</span>
                        </td>
                        <td>
                          <code
                            style={{
                              fontSize: 11.5,
                              color: "var(--cms-text-secondary)",
                              display: "inline-block",
                              maxWidth: 165,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={`/blog/${post.slug}`}
                          >
                            {post.slug}
                          </code>
                        </td>
                        <td>
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => void handleToggleStatus(post)}
                            className={`cms-badge ${
                              post.lifecycleStatus === "LIVE"
                                ? "cms-badge-success"
                                : post.lifecycleStatus === "QUEUE"
                                  ? "cms-badge-info"
                                  : "cms-badge-warning"
                            }`}
                            style={{ cursor: rowBusy ? "wait" : "pointer", border: "none" }}
                            title="Click to toggle Published / Draft"
                          >
                            {post.lifecycleStatus === "LIVE"
                              ? "Published"
                              : post.lifecycleStatus === "QUEUE"
                                ? "Queue"
                                : "Draft"}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            disabled={rowBusy}
                            className={`cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm ${
                              post.featured ? "is-featured-star" : ""
                            }`}
                            onClick={() => void handleToggleFeatured(post)}
                            title={post.featured ? "Featured article (click to unfeature)" : "Set as featured article"}
                            aria-label={post.featured ? "Unfeature article" : "Set as featured article"}
                          >
                            <Star
                              size={15}
                              fill={post.featured ? "currentColor" : "none"}
                            />
                          </button>
                        </td>
                        <td style={{ fontSize: 12.5, whiteSpace: "nowrap", color: "var(--cms-text-secondary)" }}>
                          {formatBlogDate(post.publishedAt)}
                        </td>
                        <td style={{ fontSize: 12.5, whiteSpace: "nowrap", color: "var(--cms-text-muted)" }}>
                          {formatBlogDate(post.updatedAt)}
                        </td>
                        <td>
                          <div className="cms-row" style={{ justifyContent: "flex-end", gap: 4 }}>
                            <button
                              type="button"
                              className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                              disabled={rowBusy}
                              onClick={() => openEdit(post)}
                              title="Edit"
                              aria-label={`Edit ${post.title}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                              onClick={() => setPreviewPost(post)}
                              title="Preview"
                              aria-label={`Preview ${post.title}`}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                              disabled={rowBusy}
                              onClick={() => setDeleteTarget(post)}
                              title="Delete"
                              aria-label={`Delete ${post.title}`}
                              style={{ color: "var(--cms-danger)" }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="cms-blog-pagination">
              <span style={{ fontSize: 12.5, color: "var(--cms-text-muted)" }}>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} articles
              </span>
              <div className="cms-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary cms-btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span style={{ fontSize: 12.5, padding: "0 8px", color: "var(--cms-text-secondary)" }}>
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary cms-btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {previewPost ? (
        <BlogPreviewModal
          open={Boolean(previewPost)}
          post={previewPost}
          onClose={() => setPreviewPost(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete blog post?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" from PostgreSQL?`
            : ""
        }
        confirmLabel="Delete blog"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            void handleDelete(deleteTarget);
          }
        }}
      />
    </div>
  );
}
