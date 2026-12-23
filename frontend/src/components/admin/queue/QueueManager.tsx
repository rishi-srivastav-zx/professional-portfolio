"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  Inbox,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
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
import { BulkUploadModal } from "./BulkUploadModal";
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

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function QueueManager() {
  const { notify } = useCms();

  const [mode, setMode] = useState<"list" | "editor">("list");
  const [editingRecord, setEditingRecord] = useState<ContentRecord | null>(null);
  const [previewRecord, setPreviewRecord] = useState<ContentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentRecord | null>(null);
  const [publishTarget, setPublishTarget] = useState<ContentRecord | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [data, setData] = useState<ContentListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"NON_LIVE" | "QUEUE" | "DRAFT">("NON_LIVE");
  const [sort, setSort] = useState<"newest" | "oldest" | "updated" | "queueOrder">("queueOrder");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await contentService.list({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: category === "all" ? undefined : category,
        status: statusFilter,
        sort,
      });
      setData(res);
      setSelectedIds([]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, category, statusFilter, sort]);

  useEffect(() => {
    if (mode === "list") {
      void fetchQueue();
    }
  }, [fetchQueue, mode]);

  const items = data?.items ?? [];
  const pagination = data?.pagination ?? { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 };
  const counts = data?.counts ?? { total: 0, draft: 0, queue: 0, live: 0 };

  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handlePublish = async (item: ContentRecord) => {
    try {
      await contentService.publish(item.id);
      notify("Moved to Live", `"${item.title}" is now published in the Live section.`);
      setPublishTarget(null);
      void fetchQueue();
    } catch (err) {
      notify("Publish failed", getErrorMessage(err), "error");
    }
  };

  const handleDelete = async (item: ContentRecord) => {
    try {
      await contentService.remove(item.id);
      notify("Deleted from Queue", `"${item.title}" has been removed.`, "info");
      setDeleteTarget(null);
      void fetchQueue();
    } catch (err) {
      notify("Delete failed", getErrorMessage(err), "error");
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletedCount = await contentService.bulkDelete(selectedIds);
      notify("Bulk delete completed", `${deletedCount} item(s) removed.`, "info");
      setBulkDeleteOpen(false);
      void fetchQueue();
    } catch (err) {
      notify("Bulk delete failed", getErrorMessage(err), "error");
    }
  };

  const handleBulkStatus = async (nextStatus: "DRAFT" | "QUEUE" | "LIVE") => {
    try {
      const updatedCount = await contentService.bulkStatus(selectedIds, nextStatus);
      notify(
        nextStatus === "LIVE" ? "Bulk publish completed" : "Status updated",
        `${updatedCount} item(s) moved to ${nextStatus}.`,
      );
      void fetchQueue();
    } catch (err) {
      notify("Bulk update failed", getErrorMessage(err), "error");
    }
  };

  const handleDownloadTemplate = async (format: "xlsx" | "csv") => {
    try {
      await contentService.downloadTemplate(format);
      notify("Template downloaded", `Saved content-queue-template.${format}`);
    } catch (err) {
      notify("Download failed", getErrorMessage(err), "error");
    }
  };

  if (mode === "editor") {
    return (
      <ContentEditorView
        record={editingRecord}
        contextLabel="queue"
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
      {/* Header */}
      <div className="cms-page-head" style={{ marginBottom: 0, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="cms-page-title">Content Queue</h1>
          <p className="cms-page-desc">
            Manage DRAFT and QUEUE entries stored in PostgreSQL before explicitly publishing them to Live.
          </p>
        </div>

        <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => void handleDownloadTemplate("xlsx")}
            title="Download Excel (.xlsx) template with Instructions sheet"
          >
            <Download size={14} /> Sample Template (.xlsx)
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => void handleDownloadTemplate("csv")}
            title="Download CSV sample template"
          >
            <Download size={14} /> CSV
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => setUploadOpen(true)}
          >
            <Upload size={14} /> Bulk Upload
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => void fetchQueue()}
            disabled={loading}
            title="Reload Content Queue"
          >
            <RefreshCw size={14} className={loading ? "cms-spin" : undefined} />
            Reload
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-sm"
            onClick={() => {
              setEditingRecord(null);
              setMode("editor");
            }}
          >
            <Plus size={14} /> New Content
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="cms-grid cms-grid-4" style={{ gap: 12 }}>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Total Content</span>
          <strong className="cms-blog-stat-value">{counts.total}</strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">In Queue</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-info)" }}>
            {counts.queue}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Drafts</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-warning)" }}>
            {counts.draft}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Live Published</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-success)" }}>
            {counts.live}
          </strong>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 ? (
        <div
          className="cms-row-between"
          style={{
            padding: "10px 16px",
            borderRadius: "var(--cms-radius-md)",
            background: "var(--cms-info-soft)",
            border: "1px solid var(--cms-info)",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--cms-text)" }}>
            {selectedIds.length} item(s) selected
          </span>
          <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="cms-btn cms-btn-secondary cms-btn-sm"
              onClick={() => void handleBulkStatus("DRAFT")}
            >
              Move to Draft
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-secondary cms-btn-sm"
              onClick={() => void handleBulkStatus("QUEUE")}
            >
              Move to Queue
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-primary cms-btn-sm"
              onClick={() => void handleBulkStatus("LIVE")}
            >
              <Send size={13} /> Publish Selected
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-danger cms-btn-sm"
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 size={13} /> Delete Selected
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Table Card */}
      <div className="cms-card">
        <div className="cms-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200, maxWidth: 320 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 12, color: "var(--cms-text-muted)" }} />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, slug, or author..."
            />
          </div>

          <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
            <select
              className="cms-select"
              style={{ width: 155 }}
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
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "NON_LIVE" | "QUEUE" | "DRAFT");
                setPage(1);
              }}
            >
              <option value="NON_LIVE">Queue &amp; Draft</option>
              <option value="QUEUE">Queue only</option>
              <option value="DRAFT">Draft only</option>
            </select>
            <select
              className="cms-select"
              style={{ width: 150 }}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as "newest" | "oldest" | "updated" | "queueOrder");
                setPage(1);
              }}
            >
              <option value="queueOrder">Queue order</option>
              <option value="newest">Newest created</option>
              <option value="oldest">Oldest created</option>
              <option value="updated">Recently updated</option>
            </select>
          </div>
        </div>

        {error ? (
          <div style={{ padding: 24, color: "var(--cms-danger)", fontSize: 13.5 }}>
            <strong>Unable to load queue:</strong> {error}
          </div>
        ) : loading ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--cms-text-muted)", fontSize: 13.5 }}>
            Loading content queue from database...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Inbox size={20} />}
            title="Your content queue is empty"
            description="Create a new entry or bulk upload a CSV/Excel file to populate your publishing queue."
            actionLabel="New Content"
            onAction={() => {
              setEditingRecord(null);
              setMode("editor");
            }}
          />
        ) : (
          <>
            <div className="cms-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th style={{ width: 38 }}>
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all queue items"
                      />
                    </th>
                    <th>Content</th>
                    <th>Slug</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelect(item.id)}
                          aria-label={`Select ${item.title}`}
                        />
                      </td>
                      <td>
                        <div className="cms-row" style={{ gap: 10, minWidth: 210 }}>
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
                                maxWidth: 210,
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
                            maxWidth: 150,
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
                      <td style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{item.author}</td>
                      <td style={{ fontSize: 12, whiteSpace: "nowrap", color: "var(--cms-text-secondary)" }}>
                        {fmtDate(item.createdAt)}
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: "nowrap", color: "var(--cms-text-muted)" }}>
                        {fmtDate(item.updatedAt)}
                      </td>
                      <td>
                        <span
                          className={`cms-badge ${
                            item.status === "DRAFT" ? "cms-badge-warning" : "cms-badge-info"
                          }`}
                        >
                          {item.status}
                        </span>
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
                            title="Edit (stays in Queue)"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                            onClick={() => setPreviewRecord(item)}
                            title="View Preview"
                            aria-label={`Preview ${item.title}`}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                            onClick={() => setPublishTarget(item)}
                            title="Publish / Move to Live"
                            aria-label={`Publish ${item.title}`}
                            style={{ color: "var(--cms-success)" }}
                          >
                            <Send size={14} />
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
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} item(s)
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

      <BulkUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onImported={() => void fetchQueue()}
      />

      {previewRecord ? (
        <BlogPreviewModal
          open={Boolean(previewRecord)}
          post={toPreviewPost(previewRecord)}
          onClose={() => setPreviewRecord(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete queued content?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" from the database? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
        }}
      />

      <ConfirmDialog
        open={Boolean(publishTarget)}
        title="Publish content to Live?"
        description={
          publishTarget
            ? `Move "${publishTarget.title}" from Queue to Live? Once live, its published date is set and it moves into the Live Content section.`
            : ""
        }
        confirmLabel="Publish to Live"
        onCancel={() => setPublishTarget(null)}
        onConfirm={() => {
          if (publishTarget) void handlePublish(publishTarget);
        }}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Delete selected items?"
        description={`Permanently delete ${selectedIds.length} selected content item(s) from the database?`}
        confirmLabel="Delete Selected"
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkDelete()}
      />
    </div>
  );
}
