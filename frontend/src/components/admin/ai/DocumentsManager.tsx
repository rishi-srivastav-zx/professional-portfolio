"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw, Search, Trash2, UploadCloud } from "lucide-react";
import {
  deleteAiDocumentById,
  fetchAiDocumentDetails,
  fetchAiDocuments,
  getAiErrorMessage,
  retryIngestionJobById,
  uploadAiDocument,
  type BackendAiDocument,
  type BackendDocumentStatus,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
import { ConfirmDialog, Drawer, formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

const STATUS_BADGE: Record<BackendDocumentStatus, string> = {
  UPLOADED: "cms-badge-info",
  PROCESSING: "cms-badge-warning",
  INDEXED: "cms-badge-success",
  FAILED: "cms-badge-danger",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsManager() {
  const { notify } = useCms();
  const [docs, setDocs] = useState<BackendAiDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BackendDocumentStatus | "ALL">("ALL");
  const [dragOver, setDragOver] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [previewDoc, setPreviewDoc] = useState<BackendAiDocument | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BackendAiDocument | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAiDocuments({
        page: 1,
        limit: 50,
        ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setDocs(res.data);
    } catch (err) {
      setError(getAiErrorMessage(err, "Failed to load uploaded documents."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadDocs(), 180);
    return () => window.clearTimeout(t);
  }, [loadDocs]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      const res = await uploadAiDocument({
        file,
        category: "Custom",
        onProgress: (pct) => setUploadProgress(pct),
      });
      notify("Document indexed", `${file.name} (${res.data.chunksCreated} chunks).`);
      await loadDocs();
    } catch (err) {
      const msg = getAiErrorMessage(err, "Document upload failed.");
      setUploadError(msg);
      notify("Upload failed", msg, "error");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const openPreview = async (doc: BackendAiDocument) => {
    setPreviewDoc(doc);
    setPreviewLoading(true);
    try {
      const full = await fetchAiDocumentDetails(doc.id);
      setPreviewDoc(full);
    } catch (err) {
      notify("Load failed", getAiErrorMessage(err, "Unable to fetch document details."), "error");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleRetry = async (doc: BackendAiDocument) => {
    setRetryingId(doc.id);
    try {
      const full = await fetchAiDocumentDetails(doc.id);
      const latestFailed = full.jobs?.find((j) => j.status === "FAILED");
      if (!latestFailed) {
        notify("Nothing to retry", "No failed ingestion job found for this document.");
        return;
      }
      await retryIngestionJobById(latestFailed.id);
      notify("Retry complete", `${doc.fileName} re-indexed.`);
      await loadDocs();
    } catch (err) {
      notify("Retry failed", getAiErrorMessage(err, "Unable to retry ingestion."), "error");
    } finally {
      setRetryingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAiDocumentById(deleteTarget.id);
      notify("Document deleted", `"${deleteTarget.fileName}" and its chunks were removed.`);
      setDeleteTarget(null);
      await loadDocs();
    } catch (err) {
      notify("Delete failed", getAiErrorMessage(err, "Unable to delete document."), "error");
    }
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
          void handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="cms-row" style={{ gap: 12 }}>
          <UploadCloud size={18} style={{ color: "var(--cms-info)" }} />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--cms-text)" }}>
              {uploading
                ? `Uploading & indexing… ${uploadProgress}%`
                : "Drop PDF or DOCX here or click to upload"}
            </div>
            <div className="ai-mono-meta" style={{ fontSize: 10 }}>
              PDF · DOCX // MAX 10MB (VALIDATED SERVER-SIDE)
            </div>
          </div>
        </div>
        <span className="cms-btn cms-btn-secondary cms-btn-sm">
          {uploading ? `${uploadProgress}%` : "Browse File"}
        </span>
        <input
          type="file"
          accept=".pdf,.docx"
          disabled={uploading}
          style={{ display: "none" }}
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {uploadError ? (
        <div
          role="alert"
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid rgba(220,38,38,0.25)",
            background: "rgba(220,38,38,0.06)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          {uploadError}
        </div>
      ) : null}

      <div className="ai-toolbar">
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Search uploaded documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="ai-underline-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BackendDocumentStatus | "ALL")}
        >
          <option value="ALL">All Statuses</option>
          <option value="INDEXED">Indexed</option>
          <option value="PROCESSING">Processing</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      {error ? (
        <div style={{ color: "var(--cms-danger)", fontSize: 13 }}>{error}</div>
      ) : loading ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading documents…
        </div>
      ) : docs.length === 0 ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          No documents uploaded yet. Upload a PDF or DOCX above to index it into pgvector.
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>File</th>
                <th>Type</th>
                <th>Size</th>
                <th>Status</th>
                <th>Chunks</th>
                <th>Uploaded</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--cms-text)" }}>{doc.fileName}</div>
                    {doc.errorMessage ? (
                      <div style={{ fontSize: 11, color: "var(--cms-danger)" }}>{doc.errorMessage}</div>
                    ) : null}
                  </td>
                  <td>
                    <span className="cms-badge">{doc.fileType}</span>
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {formatBytes(doc.sizeBytes)}
                  </td>
                  <td>
                    <span className={`cms-badge ${STATUS_BADGE[doc.status]}`}>{doc.status}</span>
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {doc.chunksCount}
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {formatRelativeTime(doc.createdAt)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="cms-row" style={{ gap: 4, justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon"
                        title="Preview chunks"
                        onClick={() => openPreview(doc)}
                      >
                        <Eye size={14} />
                      </button>
                      {doc.status === "FAILED" ? (
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon"
                          title="Retry ingestion"
                          disabled={retryingId === doc.id}
                          onClick={() => handleRetry(doc)}
                        >
                          <RefreshCw size={14} className={retryingId === doc.id ? "ai-spin" : ""} />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon"
                        title="Delete document"
                        onClick={() => setDeleteTarget(doc)}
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

      <Drawer
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.fileName ?? "Document Details"}
      >
        {previewDoc ? (
          <div className="cms-stack" style={{ gap: 16 }}>
            <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
              <span className="cms-badge">{previewDoc.fileType}</span>
              <span className={`cms-badge ${STATUS_BADGE[previewDoc.status]}`}>
                {previewDoc.status}
              </span>
              <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                {previewDoc.pages} PAGES · {previewDoc.tokens} TOKENS
              </span>
            </div>
            {previewLoading ? (
              <div className="ai-mono-meta">Loading chunks…</div>
            ) : (previewDoc.chunks?.length ?? 0) === 0 ? (
              <div className="ai-mono-meta">No chunks stored for this document.</div>
            ) : (
              <div className="cms-stack" style={{ gap: 8 }}>
                {previewDoc.chunks?.map((chunk) => (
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
                      {chunk.embeddingDimensions}D
                    </div>
                    <div style={{ whiteSpace: "pre-wrap" }}>{chunk.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete document?"
        description={`Deletes "${deleteTarget?.fileName ?? ""}" and removes all stored vector chunks.`}
        confirmLabel="Delete Document"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
