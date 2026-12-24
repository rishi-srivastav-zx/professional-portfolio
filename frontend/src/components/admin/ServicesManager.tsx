"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Copy,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import { useCms } from "@/lib/cms";
import type { ServiceItem } from "@/types/cms";
import {
  ConfirmDialog,
  Drawer,
  ImagePickerField,
  TagInput,
  ToggleSwitch,
} from "./AdminPrimitives";

type ServiceForm = Omit<ServiceItem, "id" | "order" | "updatedAt"> & { id?: string };

export function ServicesManager() {
  const {
    state,
    upsertService,
    deleteService,
    duplicateService,
    toggleServiceVisibility,
    reorderService,
  } = useCms();

  const [marqueeHeading, setMarqueeHeading] = useState("SERVICES");
  const [editing, setEditing] = useState<ServiceForm | null>(null);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);

  const items = [...state.services].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setFormError("");
    setEditing({
      number: "",
      title: "",
      description: "",
      icon: "",
      thumbnail: "",
      thumbAlt: "",
      alignRight: false,
      features: [],
      visible: true,
    });
  };

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      setFormError("Service title is required.");
      return;
    }
    setFormError("");
    upsertService({
      ...editing,
      number: editing.number.trim() || String(items.length + 1).padStart(2, "0"),
      title: editing.title.trim(),
    });
    setEditing(null);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Services</h1>
          <p className="cms-page-desc">
            Manage service cards, marquee heading, technology pills, imagery, alignment, and display order.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={openNew}>
          <Plus size={14} /> Add Service
        </button>
      </div>

      {/* Marquee Section Heading Control */}
      <div className="cms-card">
        <div
          className="cms-card-body"
          style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "14px 18px" }}
        >
          <label className="cms-label" style={{ whiteSpace: "nowrap" }}>
            Marquee Heading
          </label>
          <input
            className="cms-input"
            style={{ maxWidth: 260 }}
            value={marqueeHeading}
            onChange={(e) => setMarqueeHeading(e.target.value)}
            placeholder="SERVICES"
          />
          <span className="cms-hint">
            {items.filter((s) => s.visible).length} of {items.length} services visible
          </span>
        </div>
      </div>

      {/* Full-Width Services Table */}
      <div className="cms-card">
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Tags</th>
                <th>Layout</th>
                <th>Visible</th>
                <th>Order</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((srv, idx) => (
                <tr key={srv.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <img src={srv.thumbnail} alt={srv.thumbAlt || srv.title} className="cms-thumb" />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>
                          <span style={{ color: "var(--cms-brand)", marginRight: 6, fontSize: 12 }}>
                            {srv.number}
                          </span>
                          {srv.title}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--cms-text-muted)",
                            maxWidth: 420,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {srv.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="cms-row" style={{ gap: 4 }}>
                      {srv.features.slice(0, 3).map((f) => (
                        <span key={f} className="cms-badge cms-badge-neutral">
                          {f}
                        </span>
                      ))}
                      {srv.features.length > 3 ? (
                        <span className="cms-badge cms-badge-neutral">+{srv.features.length - 3}</span>
                      ) : null}
                    </div>
                  </td>
                  <td style={{ fontSize: 12.5, color: "var(--cms-text-secondary)", whiteSpace: "nowrap" }}>
                    {srv.alignRight ? "Image Left" : "Image Right"}
                  </td>
                  <td>
                    <ToggleSwitch checked={srv.visible} onChange={() => toggleServiceVisibility(srv.id)} />
                  </td>
                  <td>
                    <div className="cms-row" style={{ gap: 2, flexWrap: "nowrap" }}>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        disabled={idx === 0}
                        onClick={() => reorderService(srv.id, "up")}
                        aria-label="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        disabled={idx === items.length - 1}
                        onClick={() => reorderService(srv.id, "down")}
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
                        setEditing({ ...srv });
                      }}
                      title="Edit"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => duplicateService(srv.id)}
                      title="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      style={{ color: "var(--cms-danger)" }}
                      onClick={() => setDeleteTarget(srv)}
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
      </div>

      {/* Service Editor Drawer with Live Pill-Card Preview */}
      <Drawer
        open={editing !== null}
        wide
        title={editing?.id ? "Edit Service Card" : "Add New Service Card"}
        subtitle="Preview updates live as you edit the title, description, tags, and image."
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave}>
              {editing?.id ? "Save Service" : "Create Service"}
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack" style={{ gap: 20 }}>
            {/* Live Pill Preview inside Drawer */}
            <div style={{ background: "#0a0a0b", padding: 16, borderRadius: 12, border: "1px solid #1f1f22" }}>
              <div
                className={`cms-srv-pill-card ${editing.alignRight ? "is-reversed" : ""}`}
                style={{ gridTemplateColumns: editing.alignRight ? "190px 1fr" : "1fr 190px", padding: "14px 20px", gap: 18 }}
              >
                <div className="cms-srv-pill-body" style={{ gap: 12 }}>
                  <span className="cms-srv-pill-num" style={{ fontSize: 12 }}>
                    {editing.number || "01"}
                    <ArrowRight size={11} style={{ opacity: 0.55 }} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="cms-srv-pill-title" style={{ fontSize: 17 }}>
                      {editing.title || "SERVICE TITLE"}
                    </div>
                    <p className="cms-srv-pill-desc" style={{ fontSize: 12, marginTop: 6 }}>
                      {editing.description || "Describe what this service delivers."}
                    </p>
                    <div className="cms-srv-pill-tags" style={{ marginTop: 10 }}>
                      {editing.features.map((tag) => (
                        <span key={tag} className="cms-srv-pill-tag" style={{ fontSize: 9.5, padding: "3px 9px" }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="cms-srv-pill-media">
                  {editing.thumbnail ? (
                    <img
                      src={editing.thumbnail}
                      alt={editing.thumbAlt || editing.title || "Preview"}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        minHeight: 100,
                        display: "grid",
                        placeItems: "center",
                        fontSize: 11,
                        color: "#71717a",
                        background: "#18181b",
                      }}
                    >
                      No image
                    </div>
                  )}
                </div>
              </div>
            </div>

            {formError ? <div className="cms-error-text">{formError}</div> : null}

            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Display Number</label>
                <input
                  className="cms-input"
                  value={editing.number}
                  onChange={(e) => setEditing({ ...editing, number: e.target.value })}
                  placeholder="01"
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Card Image Alignment</label>
                <select
                  className="cms-select"
                  value={editing.alignRight ? "left" : "right"}
                  onChange={(e) => setEditing({ ...editing, alignRight: e.target.value === "left" })}
                >
                  <option value="right">Image Right (Default)</option>
                  <option value="left">Image Left (Alternating)</option>
                </select>
              </div>
            </div>

            <div className="cms-field">
              <label className="cms-label">Service Title *</label>
              <input
                className={`cms-input ${formError && !editing.title.trim() ? "has-error" : ""}`}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Full Stack Web Development"
              />
            </div>

            <div className="cms-field">
              <label className="cms-label">Description</label>
              <textarea
                className="cms-textarea"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Building complete, scalable and responsive web applications..."
              />
            </div>

            <div className="cms-field">
              <label className="cms-label">Technology / Feature Pills</label>
              <TagInput
                values={editing.features}
                onChange={(features) => setEditing({ ...editing, features })}
                placeholder="React.js, Next.js, TypeScript..."
              />
            </div>

            <ImagePickerField
              label="Stadium Thumbnail Image"
              value={editing.thumbnail}
              folder="/portfolio/services"
              preset="default"
              onChange={(thumbnail) => setEditing({ ...editing, thumbnail })}
            />

            <div className="cms-field">
              <label className="cms-label">Image Alt Text</label>
              <input
                className="cms-input"
                value={editing.thumbAlt ?? ""}
                onChange={(e) => setEditing({ ...editing, thumbAlt: e.target.value })}
                placeholder="Describe the 3D illustration for accessibility"
              />
            </div>

            <ToggleSwitch
              checked={editing.visible}
              onChange={(visible) => setEditing({ ...editing, visible })}
              label="Visible on public Services section"
            />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete service?"
        description={`Remove "${deleteTarget?.title}" from Services?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteService(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
