"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Cloud,
  Copy,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { contentService } from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";
import type { MediaAsset, MediaCategory } from "@/types/cms";
import { ConfirmDialog, Drawer, EmptyState } from "./AdminPrimitives";

const CATEGORIES: MediaCategory[] = [
  "Portfolio",
  "Services",
  "Profile",
  "Certificates",
  "Shapes",
];

interface UnifiedAsset extends MediaAsset {
  source: "imagekit" | "local";
  fileId?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function MediaLibrary() {
  const { state, addMediaAsset, updateMediaAlt, deleteMediaAsset, notify } = useCms();

  const [cloudAssets, setCloudAssets] = useState<UnifiedAsset[]>([]);
  const [cloudConfigured, setCloudConfigured] = useState<boolean | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "imagekit" | "local">("all");
  const [category, setCategory] = useState<"all" | MediaCategory>("all");
  const [selected, setSelected] = useState<UnifiedAsset | null>(null);
  const [altDraft, setAltDraft] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedAsset | null>(null);
  const [newAsset, setNewAsset] = useState({
    fileName: "",
    url: "/assets/images/thumbs/portfolio-three-thumb1.jpg",
    category: "Portfolio" as MediaCategory,
    dimensions: "1200 × 900",
    size: "220 KB",
    altText: "",
  });

  const fetchImageKitMedia = useCallback(async () => {
    setLoadingCloud(true);
    try {
      const res = await contentService.listMedia();
      setCloudConfigured(res.configured);
      setCloudAssets(
        res.items.map((item) => ({
          id: `ik-${item.fileId}`,
          fileId: item.fileId,
          source: "imagekit" as const,
          fileName: item.name,
          url: item.url,
          category: "Portfolio" as MediaCategory,
          dimensions: item.width && item.height ? `${item.width} × ${item.height}` : "—",
          size: formatBytes(item.size),
          altText: item.name,
          uploadedAt: item.createdAt,
        })),
      );
    } catch {
      setCloudConfigured(false);
    } finally {
      setLoadingCloud(false);
    }
  }, []);

  useEffect(() => {
    void fetchImageKitMedia();
  }, [fetchImageKitMedia]);

  // Combine live ImageKit CDN assets + local CMS assets, deduplicating by URL
  const combined = useMemo<UnifiedAsset[]>(() => {
    const seenUrls = new Set<string>();
    const list: UnifiedAsset[] = [];

    for (const asset of cloudAssets) {
      if (!seenUrls.has(asset.url)) {
        seenUrls.add(asset.url);
        list.push(asset);
      }
    }

    for (const asset of state.media) {
      if (!seenUrls.has(asset.url)) {
        seenUrls.add(asset.url);
        list.push({ ...asset, source: "local" });
      }
    }

    return list;
  }, [cloudAssets, state.media]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combined.filter((m) => {
      if (sourceFilter !== "all" && m.source !== sourceFilter) return false;
      if (category !== "all" && m.source === "local" && m.category !== category) return false;
      return (
        !q ||
        m.fileName.toLowerCase().includes(q) ||
        m.altText.toLowerCase().includes(q) ||
        m.url.toLowerCase().includes(q)
      );
    });
  }, [combined, sourceFilter, category, query]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await contentService.uploadImageToImageKit(file, "/portfolio/media", "default");
      addMediaAsset({
        fileName: res.name,
        url: res.url,
        category: "Portfolio",
        dimensions: `${res.width} × ${res.height}`,
        size: formatBytes(res.size),
        altText: file.name.replace(/\.[^.]+$/, ""),
      });
      const pct = res.compression?.compressionPercent;
      notify(
        "Image uploaded to ImageKit",
        pct && pct > 0
          ? `Compressed (${pct}% smaller) and added to Media Library.`
          : "Added to Media Library.",
      );
      void fetchImageKitMedia();
    } catch (err) {
      notify("Upload failed", getErrorMessage(err), "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (asset: UnifiedAsset) => {
    if (asset.source === "imagekit" && asset.fileId) {
      try {
        await contentService.deleteMedia(asset.fileId);
        notify("Deleted from ImageKit", asset.fileName, "info");
        setCloudAssets((prev) => prev.filter((item) => item.fileId !== asset.fileId));
        if (selected?.id === asset.id) setSelected(null);
      } catch (err) {
        notify("Delete failed", getErrorMessage(err), "error");
      }
    } else {
      deleteMediaAsset(asset.id);
      if (selected?.id === asset.id) setSelected(null);
    }
    setDeleteTarget(null);
  };

  const copyUrl = (url: string, id: string) => {
    navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  return (
    <div className="cms-stack" style={{ gap: 16 }}>
      <div className="cms-page-head" style={{ marginBottom: 0, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="cms-page-title">Media Library</h1>
          <p className="cms-page-desc">
            Every image uploaded to ImageKit is automatically compressed with Sharp and listed here alongside local assets.
          </p>
        </div>
        <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => void fetchImageKitMedia()}
            disabled={loadingCloud}
            title="Sync ImageKit uploads"
          >
            <RefreshCw size={14} className={loadingCloud ? "cms-spin" : undefined} />
            Sync
          </button>
          <label
            className="cms-btn cms-btn-primary cms-btn-sm"
            style={{ cursor: uploading ? "wait" : "pointer" }}
          >
            <Upload size={14} />
            {uploading ? "Compressing & Uploading..." : "Upload Image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              disabled={uploading}
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleUpload(file);
              }}
            />
          </label>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => setAddOpen(true)}
          >
            <Plus size={14} /> Add URL
          </button>
        </div>
      </div>

      {/* Quick Counts */}
      <div className="cms-grid cms-grid-3" style={{ gap: 12 }}>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Total Assets</span>
          <strong className="cms-blog-stat-value">{combined.length}</strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">ImageKit CDN Uploads</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-info)" }}>
            {cloudAssets.length}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Local Portfolio Assets</span>
          <strong className="cms-blog-stat-value">{state.media.length}</strong>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200, maxWidth: 320 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "var(--cms-text-muted)" }} />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search filename, alt text, or URL..."
            />
          </div>

          <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
            <select
              className="cms-select"
              style={{ width: 155 }}
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as "all" | "imagekit" | "local")}
            >
              <option value="all">All sources</option>
              <option value="imagekit">ImageKit CDN</option>
              <option value="local">Local assets</option>
            </select>
            <select
              className="cms-select"
              style={{ width: 160 }}
              value={category}
              onChange={(e) => setCategory(e.target.value as "all" | MediaCategory)}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="cms-card-body">
          {cloudConfigured === false ? (
            <div
              style={{
                marginBottom: 14,
                padding: "9px 12px",
                borderRadius: "var(--cms-radius-sm)",
                background: "var(--cms-surface-subtle)",
                border: "1px solid var(--cms-border)",
                fontSize: 12.5,
                color: "var(--cms-text-secondary)",
              }}
            >
              ImageKit cloud sync will activate automatically once your <code>IMAGEKIT_*</code> keys are set in <code>backend/.env</code> and the server restarts.
            </div>
          ) : null}

          {filtered.length === 0 ? (
            <EmptyState
              icon={<ImageIcon size={20} />}
              title="No media assets found"
              description="Upload an image or adjust your search filters."
              actionLabel="Add URL"
              onAction={() => setAddOpen(true)}
            />
          ) : (
            <div className="cms-media-grid">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  className={`cms-media-card ${selected?.id === asset.id ? "is-selected" : ""}`}
                  style={{ padding: 0, textAlign: "left", position: "relative" }}
                  onClick={() => {
                    setSelected(asset);
                    setAltDraft(asset.altText);
                  }}
                >
                  <img src={asset.url} alt={asset.altText} className="cms-media-img" loading="lazy" />
                  {asset.source === "imagekit" ? (
                    <span
                      className="cms-badge cms-badge-info"
                      style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 10,
                      }}
                    >
                      <Cloud size={10} /> CDN
                    </span>
                  ) : null}
                  <div className="cms-media-meta">
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: "var(--cms-text)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {asset.fileName}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--cms-text-muted)", marginTop: 2 }}>
                      {asset.size} · {asset.dimensions}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Asset Details Drawer */}
      <Drawer
        open={selected !== null}
        title={selected?.fileName ?? "Asset Details"}
        subtitle={
          selected
            ? `${selected.source === "imagekit" ? "ImageKit CDN" : "Local"} · ${selected.dimensions} · ${selected.size}`
            : undefined
        }
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                style={{ color: "var(--cms-danger)", marginRight: "auto" }}
                onClick={() => setDeleteTarget(selected)}
              >
                <Trash2 size={14} /> Delete
              </button>
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setSelected(null)}>
                Close
              </button>
              {selected.source === "local" ? (
                <button
                  type="button"
                  className="cms-btn cms-btn-primary"
                  onClick={() => {
                    updateMediaAlt(selected.id, altDraft);
                    setSelected({ ...selected, altText: altDraft });
                  }}
                >
                  Save Alt Text
                </button>
              ) : null}
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="cms-stack">
            <img
              src={selected.url}
              alt={selected.altText}
              style={{
                width: "100%",
                borderRadius: 10,
                border: "1px solid var(--cms-border)",
                maxHeight: 280,
                objectFit: "contain",
                background: "var(--cms-surface-subtle)",
              }}
            />
            <div className="cms-field">
              <div className="cms-row-between">
                <label className="cms-label" style={{ margin: 0 }}>Asset URL</label>
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost cms-btn-sm"
                  onClick={() => copyUrl(selected.url, selected.id)}
                >
                  {copiedId === selected.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId === selected.id ? "Copied" : "Copy URL"}
                </button>
              </div>
              <input className="cms-input" readOnly value={selected.url} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Alt Text</label>
              <textarea
                className="cms-textarea"
                value={altDraft}
                disabled={selected.source === "imagekit"}
                onChange={(e) => setAltDraft(e.target.value)}
              />
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Add URL Asset Drawer */}
      <Drawer
        open={addOpen}
        title="Add Media URL"
        subtitle="Register an existing image URL in the library."
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => {
                if (!newAsset.fileName.trim() || !newAsset.url.trim()) return;
                addMediaAsset(newAsset);
                setAddOpen(false);
                setNewAsset({
                  fileName: "",
                  url: "/assets/images/thumbs/portfolio-three-thumb1.jpg",
                  category: "Portfolio",
                  dimensions: "1200 × 900",
                  size: "220 KB",
                  altText: "",
                });
              }}
            >
              Add Asset
            </button>
          </>
        }
      >
        <div className="cms-stack">
          <div className="cms-field">
            <label className="cms-label">File Name *</label>
            <input
              className="cms-input"
              value={newAsset.fileName}
              onChange={(e) => setNewAsset({ ...newAsset, fileName: e.target.value })}
              placeholder="project-cover.jpg"
            />
          </div>
          <div className="cms-field">
            <label className="cms-label">Image URL *</label>
            <input
              className="cms-input"
              value={newAsset.url}
              onChange={(e) => setNewAsset({ ...newAsset, url: e.target.value })}
            />
          </div>
          <div className="cms-grid cms-grid-2">
            <div className="cms-field">
              <label className="cms-label">Category</label>
              <select
                className="cms-select"
                value={newAsset.category}
                onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value as MediaCategory })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="cms-field">
              <label className="cms-label">Dimensions</label>
              <input
                className="cms-input"
                value={newAsset.dimensions}
                onChange={(e) => setNewAsset({ ...newAsset, dimensions: e.target.value })}
              />
            </div>
          </div>
          <div className="cms-field">
            <label className="cms-label">Alt Text</label>
            <input
              className="cms-input"
              value={newAsset.altText}
              onChange={(e) => setNewAsset({ ...newAsset, altText: e.target.value })}
            />
          </div>
        </div>
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete media asset?"
        description={
          deleteTarget?.source === "imagekit"
            ? `Delete "${deleteTarget.fileName}" from ImageKit CDN? Shared images used by content items are protected.`
            : `Remove "${deleteTarget?.fileName}" from the local library?`
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
        }}
      />
    </div>
  );
}
