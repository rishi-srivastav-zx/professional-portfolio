"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { SkillCategory, SkillItem } from "@/types/cms";
import { ConfirmDialog, Drawer, ToggleSwitch } from "./AdminPrimitives";

type SkillForm = Omit<SkillItem, "id" | "order" | "category"> & {
  id?: string;
  category: SkillCategory | "";
};

const CATEGORIES: SkillCategory[] = [
  "Frontend",
  "Backend & Database",
  "Tools & Platforms",
  "Focus Area",
];

export function SkillsManager() {
  const { state, upsertSkill, deleteSkill, toggleSkillVisibility, reorderSkill } = useCms();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | SkillCategory>("all");
  const [editing, setEditing] = useState<SkillForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);

  const filtered = [...state.skills]
    .sort((a, b) => a.order - b.order)
    .filter((s) => {
      if (catFilter !== "all" && s.category !== catFilter) return false;
      const q = query.trim().toLowerCase();
      return !q || s.name.toLowerCase().includes(q);
    });

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Skills & Technologies</h1>
          <p className="cms-page-desc">
            Organize technical capabilities, proficiency levels, categories, and order.
          </p>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-primary"
          onClick={() =>
            setEditing({ name: "", category: "", icon: "", level: 50, visible: true })
          }
        >
          <Plus size={14} /> Add Skill
        </button>
      </div>

      <div className="cms-card">
        <div className="cms-toolbar">
          <div style={{ position: "relative", flex: 1, maxWidth: 300 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "var(--cms-text-muted)" }} />
            <input className="cms-input" style={{ paddingLeft: 32 }} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search skills..." />
          </div>
          <select className="cms-select" style={{ width: 185 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value as "all" | SkillCategory)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Technology</th>
                <th>Category</th>
                <th>Level</th>
                <th>Visible</th>
                <th>Order</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((skill, idx) => (
                <tr key={skill.id}>
                  <td style={{ fontWeight: 600 }}>{skill.name}</td>
                  <td><span className="cms-badge cms-badge-neutral">{skill.category}</span></td>
                  <td style={{ minWidth: 160 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="cms-progress" style={{ flex: 1 }}>
                        <div className="cms-progress-fill" style={{ width: `${skill.level}%` }} />
                      </div>
                      <span style={{ fontSize: 12, color: "var(--cms-text-muted)", width: 32 }}>{skill.level}%</span>
                    </div>
                  </td>
                  <td><ToggleSwitch checked={skill.visible} onChange={() => toggleSkillVisibility(skill.id)} /></td>
                  <td>
                    <div className="cms-row" style={{ gap: 2 }}>
                      <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === 0} onClick={() => reorderSkill(skill.id, "up")}><ArrowUp size={13} /></button>
                      <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === filtered.length - 1} onClick={() => reorderSkill(skill.id, "down")}><ArrowDown size={13} /></button>
                    </div>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" onClick={() => setEditing({ ...skill })}><Edit3 size={14} /></button>
                    <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" style={{ color: "var(--cms-danger)" }} onClick={() => setDeleteTarget(skill)}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={editing !== null}
        title={editing?.id ? "Edit Skill" : "Add Skill"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => {
                if (!editing || !editing.name.trim()) return;
                upsertSkill({
                  ...editing,
                  name: editing.name.trim(),
                  category: editing.category || "Frontend",
                });
                setEditing(null);
              }}
            >
              Save Skill
            </button>
          </>
        }
      >
        {editing ? (
          <div className="cms-stack">
            <div className="cms-field">
              <label className="cms-label">Technology Name *</label>
              <input className="cms-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Category</label>
              <select className="cms-select" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as SkillCategory | "" })}>
                <option value="">Select category...</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="cms-field">
              <div className="cms-label-row">
                <label className="cms-label">Experience Level</label>
                <span className="cms-hint">{editing.level}%</span>
              </div>
              <input type="range" min={10} max={100} value={editing.level} onChange={(e) => setEditing({ ...editing, level: Number(e.target.value) })} />
            </div>
            <ToggleSwitch checked={editing.visible} onChange={(visible) => setEditing({ ...editing, visible })} label="Visible on site" />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete skill?"
        description={`Remove "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSkill(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
