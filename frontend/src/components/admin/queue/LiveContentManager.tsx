"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Radio,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  contentService,
  type ContentListResponse,
  type ContentRecord,
} from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";
import type { BlogCategory, BlogPost } from "@/types";
import { ConfirmDialog, EmptyState } from "../AdminPrimitives";
import { BlogPreviewModal } from "../blog/BlogPreviewModal";
import { BLOG_EDITOR_CATEGORIES } from "../blog/blogUtils";
import { ContentEditorView } from "./ContentEditorView";

const PAGE_SIZE = 10;

function toPreviewPost(item: ContentRecord): BlogPost {
  return {
    id: item.id.slice(0, 6),
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    category: (BLOG_EDITOR_CATEGORIES.includes(item.category as Exclude<BlogCategory, "All Articles">)
      ? item.category
      : "Development") as Exclude<BlogCategory, "All Articles">,
    tags: item.tags,
    coverImage: item.featuredImage,
    coverAlt: item.featuredAlt || item.title,
    publishedAt: (item.publishedAt ?? item.createdAt).slice(0, 10),
    updatedAt: item.updatedAt.slice(0, 10),
    readTime: item.readTime,
    featured: item.featured,
    content: Array.isArray(item.content) ? item.content : [],
  };
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function LiveContentManager() {
  const { notify } = useCms();

  const [mode, setMode] = useState<"list" | "editor">("list");
  const [editingRecord, setEditingRecord] = useState<ContentRecord | null>(null);
  const [previewRecord, setPreviewRecord] = useState<ContentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentRecord | null>(null);

  const [data, setData] = useState<ContentListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "updated">("newest");
  const [page, setPage] = useState(1);

  const fetchLive = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await contentService.list({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: category === "all" ? undefined : category,
        status: "LIVE",
        sort,
      });
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, category, sort]);

  useEffect(() => {
    if (mode === "list") {
      void fetchLive();
    }
  }, [fetchLive, mode]);

  const items = data?.items ?? [];
  const pagination = data?.pagination ?? { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 };

  const handleDelete = async (item: ContentRecord) => {
    try {
      await contentService.remove(item.id);
      notify("Live content deleted", `"${item.title}" has been removed.`, "info");
      setDeleteTarget(null);
      void fetchLive();
    } catch (err) {
      notify("Delete failed", getErrorMessage(err), "error");
    }
  };

  if (mode === "editor" && editingRecord) {
    return (
      <ContentEditorView
        record={editingRecord}
        contextLabel="live"
        onSaved={() => {
          setEditingRecord(null);
          setMode("list");
        }}
        onCancel={() => {
          setEditingRecord(null);
          setMode("list");
        }}
      />
    );
  }

  return (
    <div className="cms-stack" style={{ gap: 16 }}>
      <div className="cms-page-head" style={{ marginBottom: 0, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="cms-page-title">Live Content</h1>
          <p className="cms-page-desc">
            Published articles currently in LIVE status. Editing keeps content LIVE and preserves its published date.
          </p>
        </div>

        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void fetchLive()}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? "cms-spin" : undefined} />
          Reload
        </button>
      </div>

      <div className="cms-card">
        <div className="cms-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200, maxWidth: 340 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 12, color: "var(--cms-text-muted)" }} />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search live title or slug..."
            />
          </div>

          <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
            <select
              className="cms-select"
              style={{ width: 160 }}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {BLOG_EDITOR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              className="cms-select"
              style={{ width: 155 }}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as "newest" | "oldest" | "updated");
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="updated">Recently updated</option>
            </select>
          </div>
        </div>

        {error ? (
          <div style={{ padding: 24, color: "var(--cms-danger)", fontSize: 13.5 }}>
            <strong>Unable to load live content:</strong> {error}
          </div>
        ) : loading ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--cms-text-muted)", fontSize: 13.5 }}>
            Loading live content from database...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Radio size={20} />}
            title="No live articles yet"
            description="Publish an item from the Content Queue to make it appear in the Live section."
          />
        ) : (
          <>
            <div className="cms-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Slug</th>
                    <th>Category</th>
                    <th>Published</th>
                    <th>Last Updated</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cms-row" style={{ gap: 10, minWidth: 220 }}>
                          <img
                            src={item.featuredImage}
                            alt={item.featuredAlt || item.title}
                            style={{
                              width: 52,
                              height: 34,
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
                                maxWidth: 230,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={item.title}
                            >
                              {item.title}
                            </div>
                            <div style={{ fontSize: 11, color: "var(--cms-text-muted)" }}>
                              {item.readTime}
                            </div>
                          </div>
                        </div>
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
                          title={item.slug}
                        >
                          {item.slug}
                        </code>
                      </td>
                      <td>
                        <span className="cms-badge cms-badge-neutral">{item.category}</span>
                      </td>
                      <td style={{ fontSize: 12.5, whiteSpace: "nowrap", color: "var(--cms-text-secondary)" }}>
                        {fmtDate(item.publishedAt)}
                      </td>
                      <td style={{ fontSize: 12.5, whiteSpace: "nowrap", color: "var(--cms-text-muted)" }}>
                        {fmtDate(item.updatedAt)}
                      </td>
                      <td>
                        <span className="cms-badge cms-badge-success">LIVE</span>
                      </td>
                      <td>
                        <div className="cms-row" style={{ justifyContent: "flex-end", gap: 4 }}>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                            onClick={() => {
                              setEditingRecord(item);
                              setMode("editor");
                            }}
                            title="Edit (remains LIVE)"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                            onClick={() => setPreviewRecord(item)}
                            title="View"
                            aria-label={`View ${item.title}`}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                            onClick={() => setDeleteTarget(item)}
                            title="Delete"
                            aria-label={`Delete ${item.title}`}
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

            <div className="cms-blog-pagination">
              <span style={{ fontSize: 12.5, color: "var(--cms-text-muted)" }}>
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} live article(s)
              </span>
              <div className="cms-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary cms-btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary cms-btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {previewRecord ? (
        <BlogPreviewModal
          open={Boolean(previewRecord)}
          post={toPreviewPost(previewRecord)}
          onClose={() => setPreviewRecord(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete live article?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" from the live database? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
        }}
      />
    </div>
  );
}
