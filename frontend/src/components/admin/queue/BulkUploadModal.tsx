"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
  X,
} from "lucide-react";
import {
  contentService,
  type BulkCommitResponse,
  type BulkPreviewResponse,
} from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";

interface BulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function BulkUploadModal({ open, onClose, onImported }: BulkUploadModalProps) {
  const { notify } = useCms();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [validating, setValidating] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<BulkPreviewResponse | null>(null);
  const [result, setResult] = useState<BulkCommitResponse | null>(null);

  if (!open) return null;

  const resetAll = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const acceptFile = (incoming: File | null) => {
    if (!incoming) return;
    setError(null);
    setPreview(null);
    setResult(null);
    const lower = incoming.name.toLowerCase();
    if (!lower.endsWith(".csv") && !lower.endsWith(".xlsx")) {
      setError("Only .csv and .xlsx files are supported.");
      return;
    }
    if (incoming.size > MAX_BYTES) {
      setError("File size exceeds the 5 MB limit.");
      return;
    }
    setFile(incoming);
  };

  const handleValidate = async () => {
    if (!file) return;
    setValidating(true);
    setError(null);
    try {
      const data = await contentService.previewBulkImport(file);
      setPreview(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setValidating(false);
    }
  };

  const handleCommit = async () => {
    if (!preview || preview.validRows.length === 0) return;
    setCommitting(true);
    setError(null);
    try {
      const res = await contentService.commitBulkImport(preview.validRows);
      setResult(res);
      notify("Bulk import completed", `${res.importedCount} item(s) imported into Queue/Draft.`);
      onImported();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div
      className="cms-overlay is-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="cms-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Bulk Upload Content"
        style={{ width: "min(860px, 95vw)", maxHeight: "90vh" }}
      >
        <div className="cms-modal-head">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Bulk Upload Content</h3>
            <p style={{ fontSize: 12, color: "var(--cms-text-muted)", marginTop: 2 }}>
              Upload CSV or Excel (.xlsx) files. Rows are validated and previewed before database import.
            </p>
          </div>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-icon"
            onClick={handleClose}
            aria-label="Close bulk upload modal"
          >
            <X size={17} />
          </button>
        </div>

        <div className="cms-modal-body cms-stack" style={{ gap: 14, overflowY: "auto", maxHeight: "65vh" }}>
          {/* Download template helper bar */}
          <div
            className="cms-row-between"
            style={{
              flexWrap: "wrap",
              gap: 10,
              padding: "10px 14px",
              borderRadius: "var(--cms-radius-md)",
              background: "var(--cms-surface-subtle)",
              border: "1px solid var(--cms-border)",
            }}
          >
            <span style={{ fontSize: 12.5, color: "var(--cms-text-secondary)" }}>
              Need the exact column format? Download a sample template first:
            </span>
            <div className="cms-row" style={{ gap: 6 }}>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                onClick={() => void contentService.downloadTemplate("xlsx")}
              >
                <Download size={13} /> Excel (.xlsx)
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                onClick={() => void contentService.downloadTemplate("csv")}
              >
                <Download size={13} /> CSV
              </button>
            </div>
          </div>

          {/* Result Summary */}
          {result ? (
            <div className="cms-stack" style={{ gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  padding: "14px 16px",
                  borderRadius: "var(--cms-radius-md)",
                  background: "var(--cms-success-soft)",
                  border: "1px solid var(--cms-success)",
                  color: "var(--cms-success)",
                }}
              >
                <CheckCircle2 size={20} />
                <div>
                  <strong>Import Finished</strong>
                  <div style={{ fontSize: 13 }}>
                    {result.importedCount} row(s) successfully imported · {result.failedCount} skipped/failed.
                  </div>
                </div>
              </div>
              {result.failed.length > 0 ? (
                <div className="cms-table-wrap">
                  <table className="cms-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Slug</th>
                        <th>Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.failed.map((f, i) => (
                        <tr key={`${f.slug}-${i}`}>
                          <td>{f.title}</td>
                          <td><code>{f.slug}</code></td>
                          <td style={{ color: "var(--cms-danger)" }}>{f.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Drop Zone */}
          {!result ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                acceptFile(e.dataTransfer.files?.[0] ?? null);
              }}
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: "28px 18px",
                borderRadius: "var(--cms-radius-md)",
                border: `2px dashed ${dragActive ? "var(--cms-info)" : "var(--cms-border-strong)"}`,
                background: dragActive ? "var(--cms-info-soft)" : "var(--cms-surface-subtle)",
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx"
                style={{ display: "none" }}
                onChange={(e) => acceptFile(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <div className="cms-stack" style={{ alignItems: "center", gap: 6 }}>
                  <FileSpreadsheet size={28} style={{ color: "var(--cms-success)" }} />
                  <div style={{ fontWeight: 650, fontSize: 14 }}>{file.name}</div>
                  <div style={{ fontSize: 12, color: "var(--cms-text-muted)" }}>
                    {(file.size / 1024).toFixed(1)} KB · Click to choose a different file
                  </div>
                </div>
              ) : (
                <div className="cms-stack" style={{ alignItems: "center", gap: 6 }}>
                  <UploadCloud size={30} style={{ color: "var(--cms-info)" }} />
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    Drag &amp; drop your CSV or Excel (.xlsx) file here
                  </div>
                  <div style={{ fontSize: 12, color: "var(--cms-text-muted)" }}>
                    or click to browse · Max size 5 MB
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                padding: "10px 14px",
                borderRadius: "var(--cms-radius-sm)",
                background: "var(--cms-danger-soft)",
                color: "var(--cms-danger)",
                fontSize: 13,
              }}
            >
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          ) : null}

          {/* Validation Preview */}
          {preview && !result ? (
            <div className="cms-stack" style={{ gap: 12 }}>
              {preview.headerErrors.length > 0 ? (
                <div
                  role="alert"
                  style={{
                    padding: "12px 14px",
                    borderRadius: "var(--cms-radius-sm)",
                    background: "var(--cms-danger-soft)",
                    border: "1px solid var(--cms-danger)",
                    color: "var(--cms-danger)",
                    fontSize: 12.5,
                  }}
                >
                  <strong>Header Validation Errors:</strong>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    {preview.headerErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <>
                  <div className="cms-grid cms-grid-3" style={{ gap: 10 }}>
                    <div className="cms-blog-stat">
                      <span className="cms-blog-stat-label">Total Rows</span>
                      <strong className="cms-blog-stat-value">{preview.summary.totalRows}</strong>
                    </div>
                    <div className="cms-blog-stat">
                      <span className="cms-blog-stat-label">Valid &amp; Ready</span>
                      <strong className="cms-blog-stat-value" style={{ color: "var(--cms-success)" }}>
                        {preview.summary.validCount}
                      </strong>
                    </div>
                    <div className="cms-blog-stat">
                      <span className="cms-blog-stat-label">Errors Found</span>
                      <strong className="cms-blog-stat-value" style={{ color: "var(--cms-danger)" }}>
                        {preview.summary.invalidCount}
                      </strong>
                    </div>
                  </div>

                  {preview.invalidRows.length > 0 ? (
                    <div className="cms-card">
                      <div className="cms-card-header" style={{ padding: "10px 14px" }}>
                        <strong style={{ fontSize: 13, color: "var(--cms-danger)" }}>
                          Invalid Rows ({preview.invalidRows.length}) — Will be skipped
                        </strong>
                      </div>
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>Row #</th>
                              <th>Title</th>
                              <th>Slug</th>
                              <th>Errors</th>
                            </tr>
                          </thead>
                          <tbody>
                            {preview.invalidRows.map((row) => (
                              <tr key={row.rowNumber}>
                                <td>{row.rowNumber}</td>
                                <td>{row.title}</td>
                                <td><code>{row.slug}</code></td>
                                <td style={{ color: "var(--cms-danger)", fontSize: 12 }}>
                                  {row.errors.join(" · ")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}

                  {preview.validRows.length > 0 ? (
                    <div className="cms-card">
                      <div className="cms-card-header" style={{ padding: "10px 14px" }}>
                        <strong style={{ fontSize: 13, color: "var(--cms-success)" }}>
                          Valid Rows Preview ({preview.validRows.length})
                        </strong>
                      </div>
                      <div className="cms-table-wrap">
                        <table className="cms-table">
                          <thead>
                            <tr>
                              <th>Row #</th>
                              <th>Title</th>
                              <th>Slug</th>
                              <th>Category</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {preview.validRows.slice(0, 20).map((row) => (
                              <tr key={row.rowNumber}>
                                <td>{row.rowNumber}</td>
                                <td style={{ fontWeight: 500 }}>{row.title}</td>
                                <td><code>{row.slug}</code></td>
                                <td>{row.category}</td>
                                <td>
                                  <span
                                    className={`cms-badge ${row.status === "DRAFT" ? "cms-badge-warning" : "cms-badge-info"}`}
                                  >
                                    {row.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </div>

        <div className="cms-modal-foot">
          {result ? (
            <button type="button" className="cms-btn cms-btn-primary" onClick={handleClose}>
              Done
            </button>
          ) : (
            <>
              <button type="button" className="cms-btn cms-btn-secondary" onClick={handleClose}>
                Cancel
              </button>
              {!preview ? (
                <button
                  type="button"
                  className="cms-btn cms-btn-primary"
                  disabled={!file || validating}
                  onClick={() => void handleValidate()}
                >
                  {validating ? "Validating..." : "Validate & Preview"}
                </button>
              ) : (
                <>
                  <button type="button" className="cms-btn cms-btn-secondary" onClick={resetAll}>
                    Choose Another File
                  </button>
                  <button
                    type="button"
                    className="cms-btn cms-btn-primary"
                    disabled={preview.validRows.length === 0 || committing}
                    onClick={() => void handleCommit()}
                  >
                    {committing
                      ? "Importing..."
                      : `Import ${preview.validRows.length} Valid Row(s)`}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
