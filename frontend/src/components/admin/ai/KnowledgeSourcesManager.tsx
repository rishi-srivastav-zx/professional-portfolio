"use client";

import { useMemo, useState } from "react";
import { Database, Edit3, Eye, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import { INITIAL_KNOWLEDGE_SOURCES } from "@/lib/ai/mockData";
import type { IndexStatus, KnowledgeCategory, KnowledgeSource } from "@/types/ai";
import {
  ConfirmDialog,
  Drawer,
  EmptyState,
  TagInput,
  formatRelativeTime,
} from "../AdminPrimitives";
import { IndexStatusBadge } from "./IndexStatusBadge";
import "./ai-admin.css";

const CATEGORIES: Array<KnowledgeCategory | "All"> = [
  "All",
  "Projects",
  "Skills",
  "Services",
  "Experience",
  "Education",
  "Achievements",
  "Custom",
];

const EMPTY_FORM: Omit<KnowledgeSource, "id" | "updatedAt"> = {
  title: "",
  category: "Custom",
  origin: "Manual",
  publishStatus: "draft",
  indexStatus: "pending",
  summary: "",
  content: "",
  structuredFields: [{ key: "", value: "" }],
  tags: [],
  sourceUrl: "",
  chunks: 0,
  estimatedTokens: 0,
  embeddingModel: "text-embedding-3-small",
};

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

export function KnowledgeSourcesManager() {
  const { notify } = useCms();
  const [sources, setSources] = useState<KnowledgeSource[]>(INITIAL_KNOWLEDGE_SOURCES);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<KnowledgeCategory | "All">("All");
  const [indexFilter, setIndexFilter] = useState<IndexStatus | "All">("All");
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<"content" | "fields" | "preview" | "index">("content");
  const [form, setForm] = useState<Omit<KnowledgeSource, "id" | "updatedAt">>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeSource | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((item) => {
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      const matchCat = categoryFilter === "All" || item.category === categoryFilter;
      const matchIdx = indexFilter === "All" || item.indexStatus === indexFilter;
      return matchQ && matchCat && matchIdx;
    });
  }, [sources, search, categoryFilter, indexFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, structuredFields: [{ key: "", value: "" }] });
    setDrawerTab("content");
    setDrawerOpen(true);
  };

  const openEdit = (item: KnowledgeSource, tab: "content" | "preview" = "content") => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      origin: item.origin,
      publishStatus: item.publishStatus,
      indexStatus: item.indexStatus,
      summary: item.summary,
      content: item.content,
      structuredFields:
        item.structuredFields.length > 0 ? item.structuredFields : [{ key: "", value: "" }],
      tags: item.tags,
      sourceUrl: item.sourceUrl ?? "",
      chunks: item.chunks,
      estimatedTokens: item.estimatedTokens,
      embeddingModel: item.embeddingModel,
      lastIndexedAt: item.lastIndexedAt,
      errorMessage: item.errorMessage,
    });
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  const saveForm = (publishAndIndex: boolean) => {
    if (!form.title.trim()) {
      notify("Title required", "Please provide a knowledge source title.", "error");
      return;
    }
    const cleanFields = form.structuredFields.filter((f) => f.key.trim() && f.value.trim());
    const estimatedTokens = Math.max(
      40,
      Math.round((form.summary + " " + form.content).trim().length / 4)
    );
    const updatedItem: KnowledgeSource = {
      id: editingId ?? `ks-${Date.now()}`,
      ...form,
      structuredFields: cleanFields,
      estimatedTokens,
      publishStatus: publishAndIndex ? "published" : form.publishStatus,
      indexStatus: publishAndIndex ? "indexed" : form.indexStatus,
      chunks: publishAndIndex ? Math.max(1, Math.ceil(estimatedTokens / 140)) : form.chunks,
      lastIndexedAt: publishAndIndex ? new Date().toISOString() : form.lastIndexedAt,
      errorMessage: publishAndIndex ? undefined : form.errorMessage,
      updatedAt: new Date().toISOString(),
    };
    setSources((prev) =>
      editingId ? prev.map((s) => (s.id === editingId ? updatedItem : s)) : [updatedItem, ...prev]
    );
    notify(publishAndIndex ? "Published & indexed" : "Draft saved", updatedItem.title);
    setDrawerOpen(false);
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 02 / ARCHIVE · [ {String(filtered.length).padStart(2, "0")} ENTRIES ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Knowledge Sources
          </h1>
        </div>
        <div className="cms-row" style={{ gap: 8 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => notify("Synced", "Portfolio CMS sources verified (mock).")}
          >
            <RefreshCw size={13} /> Sync CMS
          </button>
          <button type="button" className="cms-btn cms-btn-primary cms-btn-sm" onClick={openCreate}>
            <Plus size={13} /> Add Entry
          </button>
        </div>
      </div>

      {/* Category Underline Tabs */}
      <div className="ai-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`ai-tab ${categoryFilter === cat ? "is-active" : ""}`}
            onClick={() => {
              setCategoryFilter(cat);
              setPage(1);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Minimal Underline Search Toolbar */}
      <div className="ai-toolbar">
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Filter archive by title, summary, or tag..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="ai-ruled-select"
          style={{ width: 160 }}
          aria-label="Filter by index status"
          value={indexFilter}
          onChange={(e) => {
            setIndexFilter(e.target.value as IndexStatus | "All");
            setPage(1);
          }}
        >
          <option value="All">All Index States</option>
          <option value="indexed">Indexed</option>
          <option value="pending">Pending</option>
          <option value="stale">Stale</option>
          <option value="error">Error</option>
        </select>
      </div>

      {/* Editorial Ruled Ledger (no card box wrapper) */}
      {pageItems.length === 0 ? (
        <EmptyState
          icon={<Database size={20} />}
          title="No matching entries"
          description="Try another filter or add a new manual knowledge source."
          actionLabel="Add Entry"
          onAction={openCreate}
        />
      ) : (
        <div style={{ borderTop: "1px solid var(--cms-border)" }}>
          {pageItems.map((item, idx) => (
            <div key={item.id} className="ai-ledger-row">
              <span className="ai-mono-meta">
                {String((safePage - 1) * pageSize + idx + 1).padStart(2, "0")}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "var(--cms-text)" }}>
                  {item.title}
                </div>
                <div className="ai-mono-meta" style={{ fontSize: 10, marginTop: 2 }}>
                  {item.category} // {item.origin} · {formatRelativeTime(item.updatedAt)}
                </div>
              </div>
              <div className="ai-ledger-hide-md">
                <ChunkTicks chunks={item.chunks} />
              </div>
              <div>
                <IndexStatusBadge status={item.indexStatus} />
              </div>
              <div className="cms-row" style={{ gap: 2, justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Preview"
                  onClick={() => openEdit(item, "preview")}
                >
                  <Eye size={14} />
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Edit"
                  onClick={() => openEdit(item, "content")}
                >
                  <Edit3 size={14} />
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Re-index"
                  onClick={() => {
                    setSources((prev) =>
                      prev.map((s) =>
                        s.id === item.id
                          ? { ...s, indexStatus: "indexed", errorMessage: undefined }
                          : s
                      )
                    );
                    notify("Re-indexed", `"${item.title}" refreshed.`);
                  }}
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Delete"
                  style={{ color: "var(--cms-danger)" }}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="ai-pagination">
        <span className="ai-mono-meta">
          PAGE {safePage} OF {totalPages} · {filtered.length} TOTAL
        </span>
        <div className="cms-row" style={{ gap: 6 }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>

      {/* Paper-Sheet Drawer */}
      <Drawer
        open={drawerOpen}
        wide
        title={editingId ? "Edit Knowledge Entry" : "New Knowledge Entry"}
        subtitle="Structured editorial input with live citation preview."
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="cms-row" style={{ justifyContent: "space-between", width: "100%" }}>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <div className="cms-row" style={{ gap: 8 }}>
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => saveForm(false)}>
                Save Draft
              </button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={() => saveForm(true)}>
                Publish &amp; Index
              </button>
            </div>
          </div>
        }
      >
        <div className="ai-tabs" style={{ marginBottom: 18 }}>
          {(["content", "fields", "preview", "index"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`ai-tab ${drawerTab === tab ? "is-active" : ""}`}
              onClick={() => setDrawerTab(tab)}
            >
              {tab === "content" ? "Content" : tab === "fields" ? "Metadata" : tab === "preview" ? "Preview" : "Index"}
            </button>
          ))}
        </div>

        {drawerTab === "content" ? (
          <div className="cms-stack" style={{ gap: 18 }}>
            <div className="ai-ruled-field">
              <label className="ai-ruled-label">01. Title</label>
              <input
                className="ai-ruled-input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Pricing & Engagement FAQ"
              />
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="ai-ruled-field">
                <label className="ai-ruled-label">02. Category</label>
                <select
                  className="ai-ruled-select"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as KnowledgeCategory }))}
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="ai-ruled-field">
                <label className="ai-ruled-label">03. Citation URL</label>
                <input
                  className="ai-ruled-input"
                  value={form.sourceUrl}
                  onChange={(e) => setForm((f) => ({ ...f, sourceUrl: e.target.value }))}
                  placeholder="/#portfolio"
                />
              </div>
            </div>
            <div className="ai-ruled-field">
              <label className="ai-ruled-label">04. Summary</label>
              <input
                className="ai-ruled-input"
                value={form.summary}
                onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                placeholder="One-line overview"
              />
            </div>
            <div className="ai-ruled-field">
              <label className="ai-ruled-label">05. Manuscript Body</label>
              <textarea
                className="ai-ruled-textarea"
                rows={6}
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </div>
            <div className="ai-ruled-field">
              <span className="ai-ruled-label">06. Tags</span>
              <TagInput values={form.tags} onChange={(tags) => setForm((f) => ({ ...f, tags }))} />
            </div>
          </div>
        ) : null}

        {drawerTab === "fields" ? (
          <div className="cms-stack" style={{ gap: 14 }}>
            {form.structuredFields.map((field, idx) => (
              <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                <input
                  className="ai-ruled-input"
                  style={{ flex: 1 }}
                  placeholder="Key"
                  value={field.key}
                  onChange={(e) => {
                    const next = [...form.structuredFields];
                    next[idx] = { ...next[idx], key: e.target.value };
                    setForm((f) => ({ ...f, structuredFields: next }));
                  }}
                />
                <input
                  className="ai-ruled-input"
                  style={{ flex: 1.5 }}
                  placeholder="Value"
                  value={field.value}
                  onChange={(e) => {
                    const next = [...form.structuredFields];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setForm((f) => ({ ...f, structuredFields: next }));
                  }}
                />
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      structuredFields: f.structuredFields.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="cms-btn cms-btn-secondary cms-btn-sm"
              style={{ alignSelf: "flex-start" }}
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  structuredFields: [...f.structuredFields, { key: "", value: "" }],
                }))
              }
            >
              <Plus size={13} /> Add Field
            </button>
          </div>
        ) : null}

        {drawerTab === "preview" ? (
          <div className="cms-stack" style={{ gap: 14 }}>
            <span className="ai-crop-tag">{form.category} // PROOF</span>
            <h4 style={{ fontSize: 19, fontWeight: 650 }}>{form.title || "Untitled"}</h4>
            <p style={{ fontSize: 13.5 }}>{form.summary}</p>
            <div className="ai-mono-box">{form.content || "No content yet."}</div>
          </div>
        ) : null}

        {drawerTab === "index" ? (
          <div className="cms-stack" style={{ gap: 12 }}>
            <IndexStatusBadge status={form.indexStatus} />
            <div className="ai-mono-meta">MODEL // {form.embeddingModel}</div>
            <div className="ai-mono-meta">CHUNKS // {form.chunks}</div>
            {form.errorMessage ? (
              <div style={{ padding: 12, background: "var(--cms-danger-soft)", color: "var(--cms-danger)", fontSize: 13, borderRadius: 4 }}>
                {form.errorMessage}
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Knowledge Entry"
        description={`Remove "${deleteTarget?.title}" and its vector chunks?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setSources((prev) => prev.filter((s) => s.id !== deleteTarget.id));
            notify("Removed", deleteTarget.title);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
