"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { StatisticItem } from "@/types/cms";
import { ConfirmDialog, Drawer } from "./AdminPrimitives";

type StatForm = Omit<StatisticItem, "id" | "order" | "value"> & {
  id?: string;
  value: number | "";
};

export function StatsManager() {
  const { state, upsertStatistic, deleteStatistic, reorderStatistic } = useCms();
  const [editing, setEditing] = useState<StatForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StatisticItem | null>(null);

  const items = [...state.statistics].sort((a, b) => a.order - b.order);

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Statistics</h1>
          <p className="cms-page-desc">
            Control numeric highlights displayed in your Hero and About counters.
          </p>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-primary"
          onClick={() => setEditing({ title: "", value: "", suffix: "", description: "" })}
        >
          <Plus size={14} /> Add Statistic
        </button>
      </div>

      <div className="cms-grid cms-grid-2">
        {items.map((stat, idx) => (
          <div key={stat.id} className="cms-card">
            <div className="cms-card-body" style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <div>
                <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--cms-text)" }}>
                  {stat.value}
                  <span style={{ color: "var(--cms-brand)" }}>{stat.suffix}</span>
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 2 }}>{stat.title}</div>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>{stat.description}</p>
              </div>
              <div className="cms-row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === 0} onClick={() => reorderStatistic(stat.id, "up")}><ArrowUp size={13} /></button>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === items.length - 1} onClick={() => reorderStatistic(stat.id, "down")}><ArrowDown size={13} /></button>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" onClick={() => setEditing({ ...stat })}><Edit3 size={14} /></button>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" style={{ color: "var(--cms-danger)" }} onClick={() => setDeleteTarget(stat)}><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Drawer
        open={editing !== null}
        title={editing?.id ? "Edit Statistic" : "Add Statistic"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => {
                if (!editing || !editing.title.trim()) return;
                upsertStatistic({
                  ...editing,
                  title: editing.title.trim(),
                  value: editing.value === "" ? 0 : Number(editing.value),
                });
                setEditing(null);
              }}
            >
              Save Statistic
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack">
            <div className="cms-field">
              <label className="cms-label">Statistic Title *</label>
              <input className="cms-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Numeric Value</label>
                <input type="number" className="cms-input" value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value === "" ? "" : Number(e.target.value) })} placeholder="e.g. 50" />
              </div>
              <div className="cms-field">
                <label className="cms-label">Suffix</label>
                <input className="cms-input" value={editing.suffix} onChange={(e) => setEditing({ ...editing, suffix: e.target.value })} placeholder="+, %, K" />
              </div>
            </div>
            <div className="cms-field">
              <label className="cms-label">Description</label>
              <textarea className="cms-textarea" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete statistic?"
        description={`Remove "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStatistic(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
