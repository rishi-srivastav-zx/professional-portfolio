"use client";

import { useMemo, useState } from "react";
import { Eye, RefreshCw, Search, Trash2, UploadCloud } from "lucide-react";
import { useCms } from "@/lib/cms";
import { INITIAL_DOCUMENTS } from "@/lib/ai/mockData";
import type { AiDocument, DocumentFileType } from "@/types/ai";
import { ConfirmDialog, Drawer, formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

const STATUS_BADGE: Record<AiDocument["status"], string> = {
  uploaded: "cms-badge-info",
  processing: "cms-badge-warning",
  indexed: "cms-badge-success",
  failed: "cms-badge-danger",
};

export function DocumentsManager() {
  const { notify } = useCms();
  const [docs, setDocs] = useState<AiDocument[]>(INITIAL_DOCUMENTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentFileType | "All">("All");
  const [dragOver, setDragOver] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<AiDocument | null>(null);
  const [previewTab, setPreviewTab] = useState<"text" | "chunks">("text");
  const [deleteTarget, setDeleteTarget] = useState<AiDocument | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      const matchQ = !q || d.fileName.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
      const matchT = typeFilter === "All" || d.fileType === typeFilter;
      return matchQ && matchT;
    });
  }, [docs, search, typeFilter]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: AiDocument[] = Array.from(fileList).map((file, idx) => {
      const ext = file.name.split(".").pop()?.toUpperCase() || "TXT";
      const fileType: DocumentFileType =
        ext === "PDF" || ext === "DOCX" || ext === "MD" ? ext : "TXT";
      return {
        id: `doc-${Date.now()}-${idx}`,
        fileName: file.name,
        fileType,
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        category: "General",
        status: "processing",
        pages: 1,
        chunks: 0,
        tokens: 0,
        checksum: "sha256:mock…demo",
        uploadedAt: new Date().toISOString(),
        extractedText: "Mock preview: extraction runs in Phase 03 backend.",
        chunkPreviews: [],
      };
    });
    setDocs((prev) => [...added, ...prev]);
    notify("Proof queued", `${added.length} document(s) added.`);
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 03 / DOSSIER · [ {String(docs.length).padStart(2, "0")} PROOFS ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Documents
          </h1>
        </div>
      </div>

      {/* Subtle Editorial Dropzone */}
      <label
        className={`ai-dropzone ${dragOver ? "is-drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="cms-row" style={{ gap: 12 }}>
          <UploadCloud size={18} style={{ color: "var(--cms-info)" }} />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--cms-text)" }}>
              Drop proof sheets here or click to upload
            </div>
            <div className="ai-mono-meta" style={{ fontSize: 10 }}>
              PDF · DOCX · TXT · MARKDOWN // MAX 15MB
            </div>
          </div>
        </div>
        <span className="cms-btn cms-btn-secondary cms-btn-sm">Browse Files</span>
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md"
          multiple
          style={{ display: "none" }}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      <div className="ai-toolbar">
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Search dossier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="cms-row" style={{ gap: 4 }}>
          {(["All", "PDF", "DOCX", "MD", "TXT"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`ai-tab ${typeFilter === t ? "is-active" : ""}`}
              style={{ padding: "6px 10px" }}
              onClick={() => setTypeFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Contact Sheet / Proof Grid */}
      <div className="ai-proof-grid">
        {filtered.map((doc, idx) => (
          <article key={doc.id} className="ai-proof-sheet">
            <div className="cms-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <span className="ai-mono-meta">
                {String(idx + 1).padStart(2, "0")} // {doc.fileType}
              </span>
              <span className={`cms-badge ${STATUS_BADGE[doc.status]}`}>{doc.status}</span>
            </div>

            <h3 style={{ fontSize: 14.5, fontWeight: 650, lineHeight: 1.3, color: "var(--cms-text)", wordBreak: "break-word" }}>
              {doc.fileName}
            </h3>

            <div className="ai-proof-excerpt">
              {doc.extractedText || doc.errorMessage || "Pending extraction..."}
            </div>

            <div
              className="cms-row"
              style={{
                justifyContent: "space-between",
                paddingTop: 10,
                borderTop: "1px solid var(--cms-border)",
              }}
            >
              <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                {doc.size} · {doc.chunks} CHUNKS
              </span>
              <div className="cms-row" style={{ gap: 2 }}>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Preview proof"
                  onClick={() => {
                    setPreviewDoc(doc);
                    setPreviewTab("text");
                  }}
                >
                  <Eye size={14} />
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Re-process"
                  onClick={() => {
                    setDocs((prev) =>
                      prev.map((d) =>
                        d.id === doc.id ? { ...d, status: "indexed", errorMessage: undefined } : d
                      )
                    );
                    notify("Re-processed", doc.fileName);
                  }}
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                  title="Delete"
                  style={{ color: "var(--cms-danger)" }}
                  onClick={() => setDeleteTarget(doc)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Drawer
        open={Boolean(previewDoc)}
        wide
        title={previewDoc?.fileName ?? "Proof Preview"}
        subtitle={
          previewDoc
            ? `${previewDoc.fileType} · ${previewDoc.size} · ${formatRelativeTime(previewDoc.uploadedAt)}`
            : undefined
        }
        onClose={() => setPreviewDoc(null)}
      >
        {previewDoc ? (
          <div className="cms-stack" style={{ gap: 16 }}>
            <div className="ai-tabs">
              <button
                type="button"
                className={`ai-tab ${previewTab === "text" ? "is-active" : ""}`}
                onClick={() => setPreviewTab("text")}
              >
                Extracted Text
              </button>
              <button
                type="button"
                className={`ai-tab ${previewTab === "chunks" ? "is-active" : ""}`}
                onClick={() => setPreviewTab("chunks")}
              >
                Chunks ({previewDoc.chunkPreviews.length})
              </button>
            </div>
            {previewTab === "text" ? (
              <div className="ai-mono-box">{previewDoc.extractedText || "No text extracted."}</div>
            ) : (
              <div className="cms-stack" style={{ gap: 10 }}>
                {previewDoc.chunkPreviews.map((c, idx) => (
                  <div key={c.id} className="ai-chunk-item">
                    <span className="ai-mono-meta">CHUNK {idx + 1} · {c.tokens} TOK</span>
                    <p style={{ fontSize: 13 }}>{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Proof Sheet"
        description={`Delete "${deleteTarget?.fileName}" and its chunks?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
            notify("Removed", deleteTarget.fileName);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
