"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Briefcase, Copy, Edit3, Plus, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { ExperienceItem } from "@/types/cms";
import {
  ConfirmDialog,
  Drawer,
  EmptyState,
  ImagePickerField,
  ToggleSwitch,
} from "./AdminPrimitives";

type ExpForm = Omit<ExperienceItem, "id" | "order" | "updatedAt"> & { id?: string };

export function ExperienceManager() {
  const {
    state,
    upsertExperience,
    deleteExperience,
    duplicateExperience,
    reorderExperience,
  } = useCms();

  const [editing, setEditing] = useState<ExpForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [error, setError] = useState("");

  const items = [...state.experience].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setError("");
    setEditing({
      number: String(items.length + 1).padStart(2, "0"),
      organization: "Experience",
      title: "",
      year: "",
      backgroundImage: "/assets/images/thumbs/feature-three-thumb1.jpg",
      isCurrent: false,
    });
  };

  const handleSave = () => {
    if (!editing) return;
    if (!editing.organization.trim() || !editing.title.trim()) {
      setError("Label and title are required.");
      return;
    }
    setError("");
    upsertExperience({
      ...editing,
      number: editing.number.trim() || String(items.length + 1).padStart(2, "0"),
      organization: editing.organization.trim(),
      title: editing.title.trim(),
      year: editing.year.trim(),
    });
    setEditing(null);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Experience</h1>
          <p className="cms-page-desc">
            Manage timeline rows for experience, education, certificates, and courses.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={openNew}>
          <Plus size={14} /> Add Entry
        </button>
      </div>

      {items.length === 0 ? (
        <div className="cms-card">
          <EmptyState
            icon={<Briefcase size={20} />}
            title="No timeline entries yet"
            description="Add experience, education, certificates, or courses."
            actionLabel="Add Entry"
            onAction={openNew}
          />
        </div>
      ) : (
        <div className="cms-card">
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Label</th>
                  <th>Title</th>
                  <th>Year / Duration</th>
                  <th>Hover Image</th>
                  <th>Order</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id}>
                    <td style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontWeight: 600, color: "var(--cms-brand)", width: 52 }}>
                      {item.number}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className="cms-badge cms-badge-neutral">{item.organization}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                        <span>{item.title}</span>
                        {item.isCurrent ? <span className="cms-badge cms-badge-success">Current</span> : null}
                      </div>
                    </td>
                    <td style={{ color: "var(--cms-text-secondary)", whiteSpace: "nowrap" }}>
                      {item.year || "—"}
                    </td>
                    <td>
                      <img src={item.backgroundImage} alt={item.title} className="cms-thumb" />
                    </td>
                    <td>
                      <div className="cms-row" style={{ gap: 2, flexWrap: "nowrap" }}>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          disabled={idx === 0}
                          onClick={() => reorderExperience(item.id, "up")}
                          aria-label="Move up"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          disabled={idx === items.length - 1}
                          onClick={() => reorderExperience(item.id, "down")}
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
                        onClick={() => duplicateExperience(item.id)}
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
      )}

      {/* Drawer Editor with Live Dark Timeline Row Preview */}
      <Drawer
        open={editing !== null}
        wide
        title={editing?.id ? "Edit Timeline Entry" : "Add Timeline Entry"}
        subtitle="Preview matches your public Experience / Education / Certificate rows."
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave}>
              {editing?.id ? "Save Entry" : "Create Entry"}
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack" style={{ gap: 20 }}>
            {/* Live Public Timeline Row Preview */}
            <div
              style={{
                background: "#060607",
                border: "1px solid #1f1f22",
                borderRadius: 12,
                padding: "18px 22px",
                display: "grid",
                gridTemplateColumns: "42px 140px 1fr auto",
                gap: 16,
                alignItems: "center",
                color: "#f4f4f5",
              }}
            >
              <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13.5, fontWeight: 600, color: "#e4e4e7" }}>
                {editing.number || "01"}
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: "#ffffff" }}>
                {editing.organization || "Label"}
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#ffffff" }}>
                {editing.title || "Organization — Role or Degree"}
              </span>
              <span style={{ fontSize: 13, color: "#d4d4d8", whiteSpace: "nowrap" }}>
                {editing.year || "2026 - Present"}
              </span>
            </div>

            {error ? <div className="cms-error-text">{error}</div> : null}

            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Number</label>
                <input
                  className="cms-input"
                  value={editing.number}
                  onChange={(e) => setEditing({ ...editing, number: e.target.value })}
                  placeholder="01"
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Label / Category *</label>
                <input
                  className="cms-input"
                  value={editing.organization}
                  onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                  placeholder="Experience, Education, Certificate..."
                />
              </div>
            </div>

            <div className="cms-field">
              <label className="cms-label">Title *</label>
              <input
                className={`cms-input ${error && !editing.title.trim() ? "has-error" : ""}`}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Adxventure India — Full Stack Engineer"
              />
            </div>

            <div className="cms-field">
              <label className="cms-label">Year / Duration</label>
              <input
                className="cms-input"
                value={editing.year}
                onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                placeholder="Jan 2026 - Present"
              />
            </div>

            <ImagePickerField
              label="Hover Background Image"
              value={editing.backgroundImage}
              onChange={(backgroundImage) => setEditing({ ...editing, backgroundImage })}
            />

            <ToggleSwitch
              checked={editing.isCurrent}
              onChange={(isCurrent) => setEditing({ ...editing, isCurrent })}
              label="Mark as current"
            />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete entry?"
        description={`Remove "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteExperience(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
