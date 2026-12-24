"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Play,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { useCms } from "@/lib/cms";
import type { TestimonialItem } from "@/types/cms";
import {
  ConfirmDialog,
  Drawer,
  ImagePickerField,
  ToggleSwitch,
} from "./AdminPrimitives";

type TestForm = Omit<TestimonialItem, "id" | "order" | "updatedAt"> & { id?: string };

export function TestimonialsManager() {
  const {
    state,
    upsertTestimonial,
    deleteTestimonial,
    duplicateTestimonial,
    toggleTestimonialVisibility,
    reorderTestimonial,
  } = useCms();

  const [sectionHeading, setSectionHeading] = useState(
    "What clients and teams say about working together",
  );
  const [editing, setEditing] = useState<TestForm | null>(null);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);

  const items = [...state.testimonials].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setError("");
    setEditing({
      clientName: "",
      company: "",
      role: "",
      avatar: "",
      videoUrl: "",
      quote: "",
      rating: 5,
      visible: true,
    });
  };

  const handleSave = () => {
    if (!editing) return;
    if (!editing.clientName.trim() || !editing.quote.trim()) {
      setError("Author heading and quote text are required.");
      return;
    }
    setError("");
    upsertTestimonial({
      ...editing,
      clientName: editing.clientName.trim(),
      quote: editing.quote.trim(),
    });
    setEditing(null);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Testimonials</h1>
          <p className="cms-page-desc">
            Manage testimonial slider cards matching your public portfolio design.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={openNew}>
          <Plus size={14} /> Add Testimonial
        </button>
      </div>

      {/* Section Heading Control */}
      <div className="cms-card">
        <div
          className="cms-card-body"
          style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "14px 18px" }}
        >
          <label className="cms-label" style={{ whiteSpace: "nowrap" }}>
            Section Heading
          </label>
          <input
            className="cms-input"
            style={{ flex: 1, minWidth: 260, maxWidth: 520 }}
            value={sectionHeading}
            onChange={(e) => setSectionHeading(e.target.value)}
            placeholder="What clients and teams say about working together"
          />
          <span className="cms-hint">
            {items.filter((t) => t.visible).length} of {items.length} visible
          </span>
        </div>
      </div>

      {/* Full-Width Testimonials Table */}
      <div className="cms-card">
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Testimonial</th>
                <th>Quote</th>
                <th>Rating</th>
                <th>Visible</th>
                <th>Order</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <img
                        src={item.avatar}
                        alt={item.clientName}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 8,
                          objectFit: "cover",
                          border: "1px solid var(--cms-border)",
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{item.clientName}</div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--cms-text-muted)",
                            maxWidth: 260,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.role || item.company}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: "var(--cms-text-secondary)",
                        maxWidth: 380,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.quote}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "inline-flex", gap: 2 }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          style={{
                            color: i < item.rating ? "#eab308" : "var(--cms-border-strong)",
                            fill: i < item.rating ? "#eab308" : "none",
                          }}
                        />
                      ))}
                    </div>
                  </td>
                  <td>
                    <ToggleSwitch
                      checked={item.visible}
                      onChange={() => toggleTestimonialVisibility(item.id)}
                    />
                  </td>
                  <td>
                    <div className="cms-row" style={{ gap: 2, flexWrap: "nowrap" }}>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        disabled={idx === 0}
                        onClick={() => reorderTestimonial(item.id, "up")}
                        aria-label="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                        disabled={idx === items.length - 1}
                        onClick={() => reorderTestimonial(item.id, "down")}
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
                        setError("");
                        setEditing({ ...item });
                      }}
                      title="Edit"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => duplicateTestimonial(item.id)}
                      title="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      style={{ color: "var(--cms-danger)" }}
                      onClick={() => setDeleteTarget(item)}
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

      {/* Add / Edit Drawer with Live Public Testimonial Card Preview */}
      <Drawer
        open={editing !== null}
        wide
        title={editing?.id ? "Edit Testimonial" : "Add New Testimonial"}
        subtitle="Preview matches your public slider card and updates live as you edit."
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave}>
              {editing?.id ? "Save Testimonial" : "Create Testimonial"}
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack" style={{ gap: 20 }}>
            {/* Live Public Testimonial Card Preview */}
            <div
              style={{
                background: "#f8f8f7",
                border: "1px solid #e6e4df",
                borderRadius: 12,
                padding: 16,
                display: "grid",
                gridTemplateColumns: "128px 1fr",
                gap: 18,
                alignItems: "center",
                boxShadow: "0 4px 16px rgba(15,14,12,0.05)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 128,
                  height: 148,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#e5e3dd",
                }}
              >
                {editing.avatar ? (
                  <img
                    src={editing.avatar}
                    alt={editing.clientName || "Preview"}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 11,
                      color: "#76736c",
                    }}
                  >
                    No image
                  </div>
                )}
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    margin: "auto",
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#ffffff",
                    color: "#ff5100",
                    display: "grid",
                    placeItems: "center",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.16)",
                  }}
                >
                  <Play size={16} style={{ marginLeft: 2 }} />
                </span>
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 34, lineHeight: 0.8, fontWeight: 900, color: "#ff5100", fontFamily: "Georgia, serif" }}>
                    “
                  </span>
                  <div
                    style={{
                      display: "inline-flex",
                      gap: 2,
                      padding: "5px 10px",
                      borderRadius: 999,
                      background: "#ffffff",
                      border: "1px solid #e6e4df",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        style={{
                          color: i < editing.rating ? "#18181b" : "#d4d4d8",
                          fill: i < editing.rating ? "#eab308" : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <p style={{ fontSize: 13, lineHeight: 1.5, color: "#18181b", fontWeight: 500, margin: 0 }}>
                  {editing.quote || "Testimonial quote or engineering highlight goes here."}
                </p>

                <div style={{ marginTop: 12 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.01em",
                      color: "#111110",
                    }}
                  >
                    {editing.clientName || "COMPANY — ROLE"}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#76736c", marginTop: 2 }}>
                    {editing.role || "Duration • Location"}
                  </div>
                </div>
              </div>
            </div>

            {error ? <div className="cms-error-text">{error}</div> : null}

            <div className="cms-field">
              <label className="cms-label">Author / Heading *</label>
              <input
                className={`cms-input ${error && !editing.clientName.trim() ? "has-error" : ""}`}
                value={editing.clientName}
                onChange={(e) => setEditing({ ...editing, clientName: e.target.value })}
                placeholder="Adxventure India — Full Stack Engineer"
              />
            </div>

            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Subtitle / Duration & Location</label>
                <input
                  className="cms-input"
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  placeholder="January 2026 - Present • Dehradun, India"
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Rating (1–5)</label>
                <select
                  className="cms-select"
                  value={editing.rating}
                  onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="cms-field">
              <label className="cms-label">Quote / Highlight Text *</label>
              <textarea
                className={`cms-textarea ${error && !editing.quote.trim() ? "has-error" : ""}`}
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                placeholder="Developed scalable Full Stack applications..."
              />
            </div>

            <ImagePickerField
              label="Portrait Image"
              value={editing.avatar}
              folder="/portfolio/testimonials"
              preset="profile"
              onChange={(avatar) => setEditing({ ...editing, avatar })}
            />

            <div className="cms-field">
              <label className="cms-label">Play Button / External Link URL</label>
              <input
                className="cms-input"
                value={editing.videoUrl ?? ""}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <ToggleSwitch
              checked={editing.visible}
              onChange={(visible) => setEditing({ ...editing, visible })}
              label="Visible on public site"
            />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete testimonial?"
        description={`Remove "${deleteTarget?.clientName}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTestimonial(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
