"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { ArchiveItem } from "@/types/cms";
import { ConfirmDialog, Drawer, ImagePickerField, ToggleSwitch } from "./AdminPrimitives";

type ArchiveForm = Omit<ArchiveItem, "id" | "order" | "updatedAt"> & { id?: string };

export function ArchiveManager() {
  const { state, upsertArchive, deleteArchive, toggleArchiveVisibility, reorderArchive } = useCms();
  const [editing, setEditing] = useState<ArchiveForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArchiveItem | null>(null);

  const items = [...state.archive].sort((a, b) => a.order - b.order);

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Archive</h1>
          <p className="cms-page-desc">
            Manage certificates, education milestones, and archived experiments.
          </p>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-primary"
          onClick={() =>
            setEditing({
              title: "",
              description: "",
              thumbnail: "",
              category: "",
              externalUrl: "",
              year: "",
              visible: true,
            })
          }
        >
          <Plus size={14} /> Add Archive Item
        </button>
      </div>

      <div className="cms-card">
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Year</th>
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
                      <img src={item.thumbnail} alt={item.title} className="cms-thumb" />
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.title}</div>
                        <div style={{ fontSize: 12, color: "var(--cms-text-muted)" }}>{item.description}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="cms-badge cms-badge-neutral">{item.category}</span></td>
                  <td style={{ color: "var(--cms-text-secondary)" }}>{item.year}</td>
                  <td><ToggleSwitch checked={item.visible} onChange={() => toggleArchiveVisibility(item.id)} /></td>
                  <td>
                    <div className="cms-row" style={{ gap: 2 }}>
                      <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === 0} onClick={() => reorderArchive(item.id, "up")}><ArrowUp size={13} /></button>
                      <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === items.length - 1} onClick={() => reorderArchive(item.id, "down")}><ArrowDown size={13} /></button>
                    </div>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {item.externalUrl ? (
                      <a href={item.externalUrl} target="_blank" rel="noreferrer" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" title="Open link">
                        <ExternalLink size={13} />
                      </a>
                    ) : null}
                    <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" onClick={() => setEditing({ ...item })}><Edit3 size={14} /></button>
                    <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" style={{ color: "var(--cms-danger)" }} onClick={() => setDeleteTarget(item)}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={editing !== null}
        title={editing?.id ? "Edit Archive Item" : "Add Archive Item"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => {
                if (!editing || !editing.title.trim()) return;
                upsertArchive(editing);
                setEditing(null);
              }}
            >
              Save Item
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack">
            <div className="cms-field">
              <label className="cms-label">Title *</label>
              <input className="cms-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Category</label>
                <input className="cms-input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div className="cms-field">
                <label className="cms-label">Year</label>
                <input className="cms-input" value={editing.year} onChange={(e) => setEditing({ ...editing, year: e.target.value })} />
              </div>
            </div>
            <div className="cms-field">
              <label className="cms-label">Description</label>
              <textarea className="cms-textarea" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <ImagePickerField
              label="Thumbnail"
              value={editing.thumbnail}
              folder="/portfolio/archive"
              preset="projectThumbnail"
              onChange={(thumbnail) => setEditing({ ...editing, thumbnail })}
            />
            <div className="cms-field">
              <label className="cms-label">External URL</label>
              <input className="cms-input" value={editing.externalUrl} onChange={(e) => setEditing({ ...editing, externalUrl: e.target.value })} placeholder="https://..." />
            </div>
            <ToggleSwitch checked={editing.visible} onChange={(visible) => setEditing({ ...editing, visible })} label="Visible on site" />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete archive item?"
        description={`Remove "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteArchive(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
