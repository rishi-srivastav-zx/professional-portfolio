"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Copy,
  Edit3,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { contentService } from "@/api/services/content/content.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";
import type { ContentStatus, ProjectItem } from "@/types/cms";
import {
  ConfirmDialog,
  Drawer,
  EmptyState,
  ImagePickerField,
  TagInput,
  ToggleSwitch,
} from "./AdminPrimitives";

type ProjectFormState = Omit<ProjectItem, "id" | "order" | "updatedAt"> & { id?: string };

const EMPTY_PROJECT: ProjectFormState = {
  title: "",
  slug: "",
  description: "",
  longDescription: "",
  category: "",
  technologies: [],
  thumbnail: "",
  gallery: [],
  liveUrl: "",
  githubUrl: "",
  featured: false,
  status: "published",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProjectsManager() {
  const {
    state,
    upsertProject,
    deleteProject,
    duplicateProject,
    toggleProjectStatus,
    reorderProject,
    addMediaAsset,
    notify,
  } = useCms();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const categories = Array.from(new Set(state.projects.map((p) => p.category)));

  const filtered = [...state.projects]
    .sort((a, b) => a.order - b.order)
    .filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      setFormError("Project title is required.");
      return;
    }
    setFormError("");
    upsertProject({
      ...editing,
      title: editing.title.trim(),
      slug: editing.slug.trim() || slugify(editing.title),
    });
    setEditing(null);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Projects</h1>
          <p className="cms-page-desc">
            Add, edit, duplicate, reorder, and publish portfolio cards matching your public Works section.
          </p>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-primary"
          onClick={() => {
            setFormError("");
            setNewGalleryUrl("");
            setEditing({ ...EMPTY_PROJECT });
          }}
        >
          <Plus size={14} /> Add Project
        </button>
      </div>

      <div className="cms-card">
        <div className="cms-toolbar">
          <div style={{ position: "relative", flex: 1, minWidth: 200, maxWidth: 340 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 12, color: "var(--cms-text-muted)" }} />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or tech..."
            />
          </div>
          <div className="cms-row">
            <select
              className="cms-select"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | ContentStatus)}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select
              className="cms-select"
              style={{ width: 175 }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FolderKanban size={20} />}
            title="No projects match your filter"
            description="Try clearing search criteria or create a new project."
            actionLabel="Add Project"
            onAction={() => {
              setFormError("");
              setNewGalleryUrl("");
              setEditing({ ...EMPTY_PROJECT });
            }}
          />
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Tags</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project, idx) => (
                  <tr key={project.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {project.thumbnail ? (
                          <img src={project.thumbnail} alt={project.title} className="cms-thumb" />
                        ) : (
                          <div className="cms-thumb" style={{ display: "grid", placeItems: "center", fontSize: 10, color: "var(--cms-text-muted)" }}>—</div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600 }}>
                            {project.title}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: "var(--cms-text-muted)",
                              maxWidth: 380,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {project.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "var(--cms-text-secondary)", whiteSpace: "nowrap" }}>
                      {project.category}
                    </td>
                    <td>
                      <div className="cms-row" style={{ gap: 4 }}>
                        {project.technologies.slice(0, 3).map((tech) => (
                          <span key={tech} className="cms-badge cms-badge-neutral">{tech}</span>
                        ))}
                        {project.technologies.length > 3 ? (
                          <span className="cms-badge cms-badge-neutral">+{project.technologies.length - 3}</span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleProjectStatus(project.id)}
                        style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}
                        title="Click to toggle publish status"
                      >
                        <span
                          className={`cms-badge ${
                            project.status === "published"
                              ? "cms-badge-success"
                              : "cms-badge-warning"
                          }`}
                        >
                          {project.status === "published" ? "Published" : "Draft"}
                        </span>
                      </button>
                    </td>
                    <td>
                      <div className="cms-row" style={{ gap: 2, flexWrap: "nowrap" }}>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          disabled={idx === 0}
                          onClick={() => reorderProject(project.id, "up")}
                          aria-label="Move up"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          disabled={idx === filtered.length - 1}
                          onClick={() => reorderProject(project.id, "down")}
                          aria-label="Move down"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        onClick={() => {
                          setFormError("");
                          setNewGalleryUrl("");
                          setEditing({ ...project });
                        }}
                        title="Edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        onClick={() => duplicateProject(project.id)}
                        title="Duplicate"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        style={{ color: "var(--cms-danger)" }}
                        onClick={() => setDeleteTarget(project)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Project Editor Drawer with Live Portfolio Card Preview */}
      <Drawer
        open={editing !== null}
        wide
        title={editing?.id ? "Edit Project" : "Add New Project"}
        subtitle="Preview matches your public Works card and updates live as you edit."
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave}>
              {editing?.id ? "Save Changes" : "Create Project"}
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack" style={{ gap: 20 }}>
            {/* Live Public Portfolio Card Preview */}
            <div
              style={{
                background: "#f4f4f2",
                border: "1px solid #e4e2dc",
                borderRadius: 14,
                padding: 20,
                color: "#151412",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "-0.02em",
                    color: "#111110",
                  }}
                >
                  {editing.title || "PROJECT TITLE"}
                </div>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    border: "1px solid #18181b",
                    display: "inline-grid",
                    placeItems: "center",
                    color: "#18181b",
                    flexShrink: 0,
                  }}
                >
                  <ArrowUpRight size={15} />
                </span>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 12 }}>
                {editing.technologies.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 12px",
                      borderRadius: 999,
                      border: "1px solid #d7d5cf",
                      background: "#ffffff",
                      fontSize: 10.5,
                      fontWeight: 650,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: "#18181b",
                    }}
                  >
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        background: "#18181b",
                        display: "inline-block",
                      }}
                    />
                    {tag}
                  </span>
                ))}
              </div>

              <div
                style={{
                  position: "relative",
                  marginTop: 14,
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "#e5e3dd",
                  minHeight: 220,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {editing.thumbnail ? (
                  <img
                    src={editing.thumbnail}
                    alt={editing.title || "Project preview"}
                    style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <span style={{ fontSize: 12.5, color: "#76736c", fontWeight: 500 }}>
                    No thumbnail selected
                  </span>
                )}
                {editing.liveUrl ? (
                  <a
                    href={editing.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      position: "absolute",
                      top: 14,
                      right: 14,
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      background: "#ffffff",
                      color: "#151412",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 650,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
                    }}
                  >
                    <ArrowUpRight size={13} />
                    <span>View</span>
                  </a>
                ) : null}
              </div>
            </div>

            {formError ? <div className="cms-error-text">{formError}</div> : null}

            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Project Title *</label>
                <input
                  className={`cms-input ${formError && !editing.title.trim() ? "has-error" : ""}`}
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.id ? editing.slug : slugify(e.target.value),
                    })
                  }
                  placeholder="Enterprise Dashboards"
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Category</label>
                <input
                  className="cms-input"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Web Application"
                />
              </div>
            </div>

            <div className="cms-field">
              <label className="cms-label">Short Description</label>
              <textarea
                className="cms-textarea"
                style={{ minHeight: 72 }}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Concise summary displayed on cards and tables."
              />
            </div>

            <div className="cms-field">
              <label className="cms-label">Tags / Technologies</label>
              <TagInput
                values={editing.technologies}
                onChange={(technologies) => setEditing({ ...editing, technologies })}
                placeholder="REACT.JS, NEXT.JS, TYPESCRIPT..."
              />
            </div>

            <ImagePickerField
              label="Thumbnail Image"
              value={editing.thumbnail}
              folder="/portfolio/projects"
              preset="projectThumbnail"
              onChange={(thumbnail) => setEditing({ ...editing, thumbnail })}
            />

            <div className="cms-field">
              <label className="cms-label">Gallery URLs</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  className="cms-input"
                  style={{ flex: 1, minWidth: 160 }}
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="/assets/images/thumbs/..."
                />
                <label
                  className="cms-btn cms-btn-secondary"
                  style={{ cursor: uploadingGallery ? "wait" : "pointer", whiteSpace: "nowrap" }}
                  title="Upload, compress & convert gallery image to WebP"
                >
                  <Upload size={14} />
                  {uploadingGallery ? "Converting..." : "Upload"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    disabled={uploadingGallery}
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      setUploadingGallery(true);
                      void contentService
                        .uploadImageToImageKit(file, "/portfolio/projects/gallery", "projectThumbnail")
                        .then((res) => {
                          setEditing((prev) =>
                            prev ? { ...prev, gallery: [...prev.gallery, res.url] } : prev,
                          );
                          addMediaAsset({
                            fileName: res.name,
                            url: res.url,
                            category: "Portfolio",
                            dimensions: `${res.width} × ${res.height}`,
                            size: `${Math.max(1, Math.round(res.size / 1024))} KB`,
                            altText: file.name.replace(/\.[^.]+$/, ""),
                          });
                          const pct = res.compression?.compressionPercent;
                          notify(
                            "Gallery image uploaded (WEBP)",
                            pct && pct > 0
                              ? `Compressed ${pct}% smaller via Sharp and added to gallery.`
                              : "Optimized via Sharp and added to gallery.",
                          );
                        })
                        .catch((err) => notify("Upload failed", getErrorMessage(err), "error"))
                        .finally(() => setUploadingGallery(false));
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="cms-btn cms-btn-secondary"
                  onClick={() => {
                    if (!newGalleryUrl.trim()) return;
                    setEditing({
                      ...editing,
                      gallery: [...editing.gallery, newGalleryUrl.trim()],
                    });
                    setNewGalleryUrl("");
                  }}
                >
                  Add
                </button>
              </div>
              {editing.gallery.length > 0 ? (
                <div className="cms-row" style={{ marginTop: 6 }}>
                  {editing.gallery.map((url, idx) => (
                    <div key={`${url}-${idx}`} style={{ position: "relative" }}>
                      <img src={url} alt={`Gallery ${idx + 1}`} className="cms-thumb" style={{ width: 64, height: 48 }} />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            gallery: editing.gallery.filter((_, i) => i !== idx),
                          })
                        }
                        style={{
                          position: "absolute",
                          top: -6,
                          right: -6,
                          width: 18,
                          height: 18,
                          borderRadius: "50%",
                          border: 0,
                          background: "var(--cms-danger)",
                          color: "#fff",
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Live URL</label>
                <input
                  className="cms-input"
                  value={editing.liveUrl}
                  onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">GitHub URL</label>
                <input
                  className="cms-input"
                  value={editing.githubUrl}
                  onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>

            <div style={{ paddingTop: 6 }}>
              <ToggleSwitch
                checked={editing.status === "published"}
                onChange={(pub) => setEditing({ ...editing, status: pub ? "published" : "draft" })}
                label={editing.status === "published" ? "Published" : "Draft"}
              />
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete project?"
        description={`This will remove "${deleteTarget?.title}" from the portfolio.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
