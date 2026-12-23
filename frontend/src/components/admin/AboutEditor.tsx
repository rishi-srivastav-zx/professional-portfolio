"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { AboutContent } from "@/types/cms";
import { ImagePickerField, TagInput, UnsavedBar } from "./AdminPrimitives";

export function AboutEditor() {
  const { state, updateAbout } = useCms();
  const [draft, setDraft] = useState<AboutContent>(state.about);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.about);

  const handleSave = () => {
    if (!draft.heading.trim()) return;
    updateAbout({
      ...draft,
      paragraphs: draft.paragraphs.filter((p) => p.trim().length > 0),
    });
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">About Section</h1>
          <p className="cms-page-desc">
            Edit your biography, role badge, profile image, highlights, and core skills.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
          <Save size={14} /> Save Changes
        </button>
      </div>

      <div className="cms-split">
        <div className="cms-stack">
          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Heading & Role Badge</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <div className="cms-field">
                <label className="cms-label">Section Subheading</label>
                <input
                  className="cms-input"
                  value={draft.subheading}
                  onChange={(e) => setDraft({ ...draft, subheading: e.target.value })}
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Main Statement *</label>
                <textarea
                  className="cms-textarea"
                  value={draft.heading}
                  onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
                />
              </div>
              <div className="cms-grid cms-grid-2">
                <div className="cms-field">
                  <label className="cms-label">Badge Value</label>
                  <input
                    className="cms-input"
                    value={draft.roleBadgeValue}
                    onChange={(e) => setDraft({ ...draft, roleBadgeValue: e.target.value })}
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">Badge Label</label>
                  <input
                    className="cms-input"
                    value={draft.roleBadgeLabel}
                    onChange={(e) => setDraft({ ...draft, roleBadgeLabel: e.target.value })}
                  />
                </div>
              </div>
              <ImagePickerField
                label="Profile Image"
                value={draft.profileImage}
                onChange={(profileImage) => setDraft({ ...draft, profileImage })}
              />
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Biography Paragraphs</h2>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                onClick={() => setDraft({ ...draft, paragraphs: [...draft.paragraphs, ""] })}
              >
                <Plus size={13} /> Add Paragraph
              </button>
            </div>
            <div className="cms-card-body cms-stack">
              {draft.paragraphs.map((p, idx) => (
                <div key={idx} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <textarea
                    className="cms-textarea"
                    style={{ flex: 1 }}
                    value={p}
                    onChange={(e) => {
                      const next = [...draft.paragraphs];
                      next[idx] = e.target.value;
                      setDraft({ ...draft, paragraphs: next });
                    }}
                  />
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost cms-btn-icon"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        paragraphs: draft.paragraphs.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Highlights & Top Skills</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <div className="cms-field">
                <label className="cms-label">Key Highlights</label>
                <TagInput
                  values={draft.highlights}
                  onChange={(highlights) => setDraft({ ...draft, highlights })}
                />
              </div>
              <div className="cms-field">
                <label className="cms-label">Top Skills</label>
                <TagInput
                  values={draft.topSkills}
                  onChange={(topSkills) => setDraft({ ...draft, topSkills })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="cms-card" style={{ position: "sticky", top: 80 }}>
          <div className="cms-card-header">
            <h2 className="cms-card-title">Live Section Preview</h2>
          </div>
          <div className="cms-card-body">
            <div className="cms-preview-box cms-stack" style={{ gap: 12 }}>
              <span className="cms-badge cms-badge-neutral" style={{ width: "fit-content" }}>
                {draft.roleBadgeValue} · {draft.roleBadgeLabel}
              </span>
              <h3 style={{ fontSize: 17, fontWeight: 650, lineHeight: 1.35 }}>{draft.heading}</h3>
              {draft.profileImage ? (
                <img
                  src={draft.profileImage}
                  alt="About preview"
                  style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 8, border: "1px solid var(--cms-border)" }}
                />
              ) : null}
              <p style={{ fontSize: 13 }}>{draft.paragraphs[0]}</p>
              <div className="cms-row">
                {draft.topSkills.map((s) => (
                  <span key={s} className="cms-tag">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(state.about)} onSave={handleSave} />
    </div>
  );
}
