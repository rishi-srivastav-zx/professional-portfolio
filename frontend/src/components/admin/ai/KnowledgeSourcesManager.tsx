"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, Eye, RefreshCw, Search, Trash2 } from "lucide-react";
import {
  deleteKnowledgeSourceById,
  fetchKnowledgeSourceDetails,
  fetchKnowledgeSources,
  getAiErrorMessage,
  triggerBulkCmsSync,
  triggerSingleSourceSync,
  type BackendIndexStatus,
  type BackendKnowledgeCategory,
  type BackendKnowledgeSource,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
import type { IndexStatus } from "@/types/ai";
import { ConfirmDialog, Drawer, EmptyState, formatRelativeTime } from "../AdminPrimitives";
import { IndexStatusBadge } from "./IndexStatusBadge";
import "./ai-admin.css";

const CATEGORIES: Array<BackendKnowledgeCategory | "ALL"> = [
  "ALL",
  "PROJECTS",
  "SERVICES",
  "EXPERIENCE",
  "ACHIEVEMENTS",
  "SKILLS",
  "EDUCATION",
  "CUSTOM",
];

function ChunkTicks({ chunks }: { chunks: number }) {
  const filled = Math.min(6, Math.max(0, Math.round(chunks / 2.5)));
  return (
    <div className="cms-row" style={{ gap: 8 }}>
      <span className="ai-tick-bar" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`ai-tick ${i < filled ? "is-filled" : ""}`} />
        ))}
      </span>
      <span className="ai-mono-meta">{chunks}</span>
    </div>
  );
}

function toBadgeStatus(status: BackendIndexStatus): IndexStatus {
  return status.toLowerCase() as IndexStatus;
}

export function KnowledgeSourcesManager() {
  const { notify } = useCms();
  const [sources, setSources] = useState<BackendKnowledgeSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<BackendKnowledgeCategory | "ALL">("ALL");
  const [indexFilter, setIndexFilter] = useState<BackendIndexStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [detailSource, setDetailSource] = useState<BackendKnowledgeSource | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BackendKnowledgeSource | null>(null);

  const loadSources = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchKnowledgeSources({
        page,
        limit: 10,
        ...(categoryFilter !== "ALL" ? { category: categoryFilter } : {}),
        ...(indexFilter !== "ALL" ? { indexStatus: indexFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setSources(res.data);
      setTotalPages(Math.max(1, res.pagination.totalPages));
      setTotalCount(res.pagination.total);
    } catch (err) {
      setError(getAiErrorMessage(err, "Failed to load knowledge sources."));
    } finally {
      setLoading(false);
    }
  }, [page, categoryFilter, indexFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadSources(), 180);
    return () => window.clearTimeout(t);
  }, [loadSources]);

  const handleBulkSync = async () => {
    setSyncingAll(true);
    try {
      const res = await triggerBulkCmsSync(false);
      notify(
        "CMS synchronized",
        `Indexed ${res.data.indexed}, skipped ${res.data.skipped}, deleted ${res.data.deleted}, failed ${res.data.failed}.`,
      );
      await loadSources();
    } catch (err) {
      notify("Sync failed", getAiErrorMessage(err, "Unable to sync CMS."), "error");
    } finally {
      setSyncingAll(false);
    }
  };

  const handleSyncSingle = async (item: BackendKnowledgeSource) => {
    setSyncingId(item.id);
    try {
      const res = await triggerSingleSourceSync(item.id, true);
      notify("Source synced", `${item.title} (${res.data.action}).`);
      await loadSources();
    } catch (err) {
      notify("Sync failed", getAiErrorMessage(err, "Unable to sync source."), "error");
    } finally {
      setSyncingId(null);
    }
  };

  const openDetails = async (item: BackendKnowledgeSource) => {
    setDetailSource(item);
    setDetailLoading(true);
    try {
      const full = await fetchKnowledgeSourceDetails(item.id);
      setDetailSource(full);
    } catch (err) {
      notify("Load failed", getAiErrorMessage(err, "Unable to fetch source details."), "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteKnowledgeSourceById(deleteTarget.id);
      notify("Source removed", `"${deleteTarget.title}" and its vectors were deleted.`);
      setDeleteTarget(null);
      await loadSources();
    } catch (err) {
      notify("Delete failed", getAiErrorMessage(err, "Unable to delete source."), "error");
    }
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 02 / ARCHIVE · [ {String(totalCount).padStart(2, "0")} SOURCES ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Knowledge Sources
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-primary cms-btn-sm"
          disabled={syncingAll}
          onClick={handleBulkSync}
        >
          <RefreshCw size={13} className={syncingAll ? "ai-spin" : ""} />{" "}
          {syncingAll ? "Syncing CMS…" : "Sync All CMS"}
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid rgba(220,38,38,0.25)",
            background: "rgba(220,38,38,0.06)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

      <div className="ai-toolbar">
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Search knowledge sources..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="cms-row" style={{ gap: 10, flexWrap: "wrap" }}>
          <select
            className="ai-underline-input"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as BackendKnowledgeCategory | "ALL");
              setPage(1);
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "All Categories" : c}
              </option>
            ))}
          </select>
          <select
            className="ai-underline-input"
            value={indexFilter}
            onChange={(e) => {
              setIndexFilter(e.target.value as BackendIndexStatus | "ALL");
              setPage(1);
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="INDEXED">Indexed</option>
            <option value="PENDING">Pending</option>
            <option value="STALE">Stale</option>
            <option value="PROCESSING">Processing</option>
            <option value="ERROR">Error</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading knowledge sources…
        </div>
      ) : sources.length === 0 ? (
        <EmptyState
          icon={<Database size={20} />}
          title="No knowledge sources yet"
          description="Click Sync All CMS to index your published projects, services, experience, testimonials, and live blog posts."
          actionLabel="Sync All CMS"
          onAction={() => void handleBulkSync()}
        />
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Category</th>
                <th>Publish</th>
                <th>Index</th>
                <th>Chunks</th>
                <th>Updated</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--cms-text)" }}>{item.title}</div>
                    <div className="ai-mono-meta" style={{ fontSize: 10 }}>
                      {item.origin}
                      {item.externalEntityType ? ` · ${item.externalEntityType}` : ""}
                    </div>
                  </td>
                  <td>
                    <span className="cms-badge">{item.category}</span>
                  </td>
                  <td>
                    <span
                      className={`cms-badge ${
                        item.publishStatus === "PUBLISHED" ? "cms-badge-success" : "cms-badge-warning"
                      }`}
                    >
                      {item.publishStatus}
                    </span>
                  </td>
                  <td>
                    <IndexStatusBadge status={toBadgeStatus(item.indexStatus)} />
                  </td>
                  <td>
                    <ChunkTicks chunks={item.chunksCount} />
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {formatRelativeTime(item.updatedAt)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="cms-row" style={{ gap: 4, justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon"
                        title="View details"
                        onClick={() => openDetails(item)}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon"
                        title="Sync source"
                        disabled={syncingId === item.id}
                        onClick={() => handleSyncSingle(item)}
                      >
                        <RefreshCw size={14} className={syncingId === item.id ? "ai-spin" : ""} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon"
                        title="Delete source"
                        onClick={() => setDeleteTarget(item)}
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
      )}

      {totalPages > 1 ? (
        <div className="cms-row" style={{ justifyContent: "space-between", paddingTop: 8 }}>
          <span className="ai-mono-meta">
            Page {page} of {totalPages}
          </span>
          <div className="cms-row" style={{ gap: 6 }}>
            <button
              type="button"
              className="cms-btn cms-btn-secondary cms-btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-secondary cms-btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      <Drawer
        open={Boolean(detailSource)}
        onClose={() => setDetailSource(null)}
        title={detailSource?.title ?? "Source Details"}
      >
        {detailSource ? (
          <div className="cms-stack" style={{ gap: 16 }}>
            <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
              <span className="cms-badge">{detailSource.category}</span>
              <span className="cms-badge">{detailSource.publishStatus}</span>
              <IndexStatusBadge status={toBadgeStatus(detailSource.indexStatus)} />
            </div>
            {detailSource.errorMessage ? (
              <div style={{ color: "var(--cms-danger)", fontSize: 12.5 }}>
                Error: {detailSource.errorMessage}
              </div>
            ) : null}
            <div>
              <div className="ai-mono-meta" style={{ marginBottom: 6 }}>
                NORMALIZED CONTENT
              </div>
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  fontSize: 12.5,
                  lineHeight: 1.55,
                  background: "var(--cms-surface-subtle)",
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid var(--cms-border)",
                }}
              >
                {detailSource.content}
              </pre>
            </div>
            <div>
              <div className="ai-mono-meta" style={{ marginBottom: 6 }}>
                INDEXED CHUNKS ({detailSource.chunksCount})
              </div>
              {detailLoading ? (
                <div className="ai-mono-meta">Loading chunks…</div>
              ) : (detailSource.chunks?.length ?? 0) === 0 ? (
                <div className="ai-mono-meta">No chunks stored yet.</div>
              ) : (
                <div className="cms-stack" style={{ gap: 8 }}>
                  {detailSource.chunks?.map((chunk) => (
                    <div
                      key={chunk.id}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        border: "1px solid var(--cms-border)",
                        fontSize: 12,
                      }}
                    >
                      <div className="ai-mono-meta" style={{ fontSize: 10, marginBottom: 4 }}>
                        CHUNK #{chunk.chunkIndex + 1} · {chunk.tokenCount} TOKENS ·{" "}
                        {chunk.embeddingDimensions}D · {chunk.isActive ? "ACTIVE" : "INACTIVE"}
                      </div>
                      <div style={{ whiteSpace: "pre-wrap" }}>{chunk.content}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete knowledge source?"
        description={`This removes "${deleteTarget?.title ?? ""}" and all of its stored vector chunks.`}
        confirmLabel="Delete Source"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
