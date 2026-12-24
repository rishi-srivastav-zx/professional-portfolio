"use client";

import { useState, type ReactNode } from "react";
import { Image as ImageIcon, Plus, Upload, X } from "lucide-react";
import { contentService } from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <label className="cms-toggle">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`cms-toggle-track ${checked ? "is-on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="cms-toggle-thumb" />
      </button>
      {label ? <span style={{ fontSize: 13 }}>{label}</span> : null}
    </label>
  );
}

export function TagInput({
  values,
  onChange,
  placeholder = "Type and press Enter...",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!values.includes(trimmed)) {
      onChange([...values, trimmed]);
    }
    setDraft("");
  };

  return (
    <div className="cms-tags">
      {values.map((tag) => (
        <span key={tag} className="cms-tag">
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(values.filter((v) => v !== tag))}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && values.length > 0) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={add}
      />
    </div>
  );
}

export function Drawer({
  open,
  title,
  subtitle,
  wide,
  onClose,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  wide?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="cms-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`cms-drawer ${wide ? "is-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="cms-drawer-head">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 650 }}>{title}</h3>
            {subtitle ? (
              <p style={{ fontSize: 12.5, color: "var(--cms-text-muted)", marginTop: 2 }}>
                {subtitle}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-icon"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={17} />
          </button>
        </div>
        <div className="cms-drawer-body">{children}</div>
        {footer ? <div className="cms-drawer-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="cms-overlay is-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="cms-modal" role="alertdialog" aria-modal="true" aria-label={title}>
        <div className="cms-modal-head">
          <h3 style={{ fontSize: 15.5, fontWeight: 650 }}>{title}</h3>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-icon"
            onClick={onCancel}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="cms-modal-body">
          <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{description}</p>
        </div>
        <div className="cms-modal-foot">
          <button type="button" className="cms-btn cms-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="cms-btn cms-btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function UnsavedBar({
  dirty,
  onCancel,
  onSave,
  savingLabel = "Save changes",
}: {
  dirty: boolean;
  onCancel: () => void;
  onSave: () => void;
  savingLabel?: string;
}) {
  if (!dirty) return null;
  return (
    <div className="cms-unsaved-bar">
      <span style={{ fontSize: 13, fontWeight: 500 }}>
        You have unsaved changes
      </span>
      <div className="cms-row">
        <button
          type="button"
          className="cms-btn cms-btn-sm"
          style={{
            background: "rgba(255,255,255,0.14)",
            color: "var(--cms-accent-fg)",
            borderColor: "rgba(255,255,255,0.2)",
          }}
          onClick={onCancel}
        >
          Discard
        </button>
        <button type="button" className="cms-btn cms-btn-brand cms-btn-sm" onClick={onSave}>
          {savingLabel}
        </button>
      </div>
    </div>
  );
}

export function ImagePickerField({
  label,
  value,
  onChange,
  folder = "/portfolio/media",
  preset = "default",
  onUploaded,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  preset?: "blogFeatured" | "blogContent" | "profile" | "projectThumbnail" | "default";
  onUploaded?: (meta: { fileId: string; url: string; name: string }) => void;
}) {
  const { state, addMediaAsset, notify } = useCms();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await contentService.uploadImageToImageKit(file, folder, preset);
      onChange(res.url);
      onUploaded?.({ fileId: res.fileId, url: res.url, name: res.name });
      addMediaAsset({
        fileName: res.name,
        url: res.url,
        category: "Portfolio",
        dimensions: `${res.width} × ${res.height}`,
        size: `${Math.max(1, Math.round(res.size / 1024))} KB`,
        altText: file.name.replace(/\.[^.]+$/, ""),
      });
      const pct = res.compression?.compressionPercent;
      const fmt = res.compression?.format?.toUpperCase() || "WEBP";
      notify(
        `Image uploaded (${fmt})`,
        pct && pct > 0
          ? `Compressed ${pct}% smaller via Sharp and saved to Media Library.`
          : "Optimized via Sharp and saved to Media Library.",
      );
    } catch (err) {
      notify("Upload failed", getErrorMessage(err), "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="cms-field">
      <span className="cms-label">{label}</span>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {value ? (
          <img
            src={value}
            alt={label}
            style={{
              width: 56,
              height: 40,
              borderRadius: 6,
              objectFit: "cover",
              border: "1px solid var(--cms-border)",
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: 56,
              height: 40,
              borderRadius: 6,
              border: "1px dashed var(--cms-border-strong)",
              display: "grid",
              placeItems: "center",
              color: "var(--cms-text-muted)",
              flexShrink: 0,
            }}
          >
            <ImageIcon size={16} />
          </div>
        )}
        <input
          className="cms-input"
          style={{ flex: 1, minWidth: 160 }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/assets/images/..."
        />
        <label
          className="cms-btn cms-btn-secondary"
          style={{ cursor: uploading ? "wait" : "pointer", whiteSpace: "nowrap" }}
          title="Upload, compress & convert image to WebP"
        >
          <Upload size={14} />
          {uploading ? "Converting..." : "Upload"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            disabled={uploading}
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleFileUpload(file);
            }}
          />
        </label>
        <button
          type="button"
          className="cms-btn cms-btn-secondary"
          onClick={() => setOpen(true)}
        >
          Browse
        </button>
      </div>
      <span className="cms-hint" style={{ fontSize: 11.5 }}>
        Uploaded images are automatically compressed &amp; converted to WebP.
      </span>

      {open ? (
        <div
          className="cms-overlay is-center"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="cms-modal" style={{ width: "min(760px, 100%)" }}>
            <div className="cms-modal-head">
              <h3 style={{ fontSize: 15.5, fontWeight: 650 }}>Select Media Asset</h3>
              <button
                type="button"
                className="cms-btn cms-btn-ghost cms-btn-icon"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="cms-modal-body">
              <div className="cms-media-grid">
                {state.media.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    className={`cms-media-card ${asset.url === value ? "is-selected" : ""}`}
                    style={{ textAlign: "left", padding: 0 }}
                    onClick={() => {
                      onChange(asset.url);
                      setOpen(false);
                    }}
                  >
                    <img src={asset.url} alt={asset.altText} className="cms-media-img" />
                    <div className="cms-media-meta">
                      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--cms-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {asset.fileName}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--cms-text-muted)" }}>
                        {asset.dimensions}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="cms-empty">
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          background: "var(--cms-surface-hover)",
          border: "1px solid var(--cms-border)",
          display: "grid",
          placeItems: "center",
          color: "var(--cms-text-secondary)",
        }}
      >
        {icon}
      </div>
      <h4 style={{ fontSize: 15, fontWeight: 600 }}>{title}</h4>
      <p style={{ fontSize: 13, maxWidth: 340 }}>{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="cms-btn cms-btn-primary" onClick={onAction} style={{ marginTop: 6 }}>
          <Plus size={15} />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
