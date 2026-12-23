"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  FileText,
  Info,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { formatBlogDate } from "@/lib/blog";
import { useCms } from "@/lib/cms";
import type { AdminBlogPost, ContentStatus } from "@/types/cms";
import { ConfirmDialog, EmptyState } from "../AdminPrimitives";
import { BlogEditor, type BlogDraftState } from "./BlogEditor";
import { BlogPreviewModal } from "./BlogPreviewModal";
import { BLOG_EDITOR_CATEGORIES, createEmptyBlogDraft } from "./blogUtils";

const PAGE_SIZE = 6;

export function BlogsManager() {
  const {
    state,
    upsertBlog,
    deleteBlog,
    toggleBlogStatus,
    toggleBlogFeatured,
    notify,
  } = useCms();

  const [mode, setMode] = useState<"list" | "editor">("list");
  const [editingDraft, setEditingDraft] = useState<BlogDraftState | null>(null);
  const [previewPost, setPreviewPost] = useState<AdminBlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminBlogPost | null>(null);
  const [isReloading, setIsReloading] = useState(false);

  // Filters & Pagination
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured" | "standard">("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const stats = useMemo(() => {
    const total = state.blogs.length;
    const published = state.blogs.filter((b) => b.status === "published").length;
    const drafts = state.blogs.filter((b) => b.status === "draft").length;
    const featured = state.blogs.filter((b) => b.featured).length;
    return { total, published, drafts, featured };
  }, [state.blogs]);

  const allTags = useMemo(
    () => Array.from(new Set(state.blogs.flatMap((b) => b.tags))).sort(),
    [state.blogs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.blogs.filter((post) => {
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
  }, [state.blogs, query, categoryFilter, statusFilter, featuredFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreate = () => {
    setEditingDraft(createEmptyBlogDraft());
    setMode("editor");
  };

  const openEdit = (post: AdminBlogPost) => {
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

  if (mode === "editor" && editingDraft) {
    const existingSlugs = state.blogs
      .filter((b) => b.id !== editingDraft.id)
      .map((b) => b.slug);

    return (
      <BlogEditor
        initialDraft={editingDraft}
        existingSlugs={existingSlugs}
        allTags={allTags}
        isEditing={Boolean(editingDraft.id)}
        onSave={(draft) => {
          upsertBlog(draft);
          setEditingDraft(null);
          setMode("list");
        }}
        onCancel={() => {
          setEditingDraft(null);
          setMode("list");
        }}
      />
    );
  }

  const handleReload = () => {
    if (isReloading) return;
    setIsReloading(true);
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setFeaturedFilter("all");
    setSortBy("newest");
    setPage(1);
    setPreviewPost(null);
    window.setTimeout(() => {
      setIsReloading(false);
      notify("Blog list reloaded", "Refreshed the Blog Management view only.", "info");
    }, 350);
  };

  return (
    <div className="cms-stack" style={{ gap: 18 }}>
      {/* Header */}
      <div className="cms-page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="cms-page-title">Blog Management</h1>
          <p className="cms-page-desc">
            Create, edit, preview, and organize structured articles using the existing <code>BlogContentBlock[]</code> schema.
          </p>
        </div>
        <div className="cms-row" style={{ gap: 8 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            onClick={handleReload}
            disabled={isReloading}
            title="Reload Blog Management view"
            aria-label="Reload Blog Management view"
          >
            <RefreshCw
              size={14}
              className={isReloading ? "cms-spin" : undefined}
            />
            {isReloading ? "Reloading..." : "Reload"}
          </button>
          <button type="button" className="cms-btn cms-btn-primary" onClick={openCreate}>
            <Plus size={15} /> Create New Blog
          </button>
        </div>
      </div>

      {/* Explicit Frontend State Notice */}
      <div className="cms-blog-notice">
        <Info size={15} style={{ flexShrink: 0, color: "var(--cms-info)" }} />
        <span>
          <strong>Frontend CMS State Mode:</strong> Changes update the live admin dashboard state immediately and are initialized from your 6 static posts in <code>src/lib/blog.ts</code>. Database/API persistence is not connected yet.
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
          <span className="cms-blog-stat-label">Draft Blogs</span>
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

      {/* Category & Tag Quick Filters */}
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
            All ({state.blogs.length})
          </button>
          {BLOG_EDITOR_CATEGORIES.map((category) => {
            const count = state.blogs.filter((b) => b.category === category).length;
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
              <option value="draft">Draft</option>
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

        {paginated.length === 0 ? (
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
                  {paginated.map((post) => (
                    <tr key={post.id}>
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
                          onClick={() => toggleBlogStatus(post.id)}
                          className={`cms-badge ${
                            post.status === "published" ? "cms-badge-success" : "cms-badge-warning"
                          }`}
                          style={{ cursor: "pointer", border: "none" }}
                          title="Click to toggle Published / Draft"
                        >
                          {post.status === "published" ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm ${
                            post.featured ? "is-featured-star" : ""
                          }`}
                          onClick={() => toggleBlogFeatured(post.id)}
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
                  ))}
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
            ? `Are you sure you want to delete "${deleteTarget.title}" from the current frontend CMS state?`
            : ""
        }
        confirmLabel="Delete blog"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBlog(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
