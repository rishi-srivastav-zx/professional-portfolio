"use client";

import { useState } from "react";
import { Eye, Plus, Save, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { HeroContent } from "@/types/cms";
import {
  ImagePickerField,
  TagInput,
  ToggleSwitch,
  UnsavedBar,
} from "./AdminPrimitives";

export function HeroEditor() {
  const { state, updateHero, setPreviewOpen } = useCms();
  const [draft, setDraft] = useState<HeroContent>(state.hero);
  const [error, setError] = useState("");

  const dirty = JSON.stringify(draft) !== JSON.stringify(state.hero);

  const handleSave = () => {
    if (!draft.heading.trim() || !draft.subheading.trim()) {
      setError("Heading and subheading are required.");
      return;
    }
    setError("");
    updateHero(draft);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Hero Section</h1>
          <p className="cms-page-desc">
            Control your main banner headline, availability status, imagery, CTAs, and social links.
          </p>
        </div>
        <div className="cms-page-actions">
          <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setPreviewOpen(true)}>
            <Eye size={14} /> Global Preview
          </button>
          <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
            <Save size={14} /> Save Changes
          </button>
        </div>
      </div>

      {error ? (
        <div className="cms-card" style={{ padding: 12, borderColor: "var(--cms-danger)", color: "var(--cms-danger)", fontSize: 13 }}>
          {error}
        </div>
      ) : null}

      <div className="cms-split">
        <div className="cms-stack">
          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Primary Copy</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <div className="cms-grid cms-grid-2">
                <div className="cms-field">
                  <label className="cms-label">Display Watermark Title</label>
                  <input
                    className="cms-input"
                    value={draft.displayTitle}
                    onChange={(e) => setDraft({ ...draft, displayTitle: e.target.value })}
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">Main Heading *</label>
                  <input
                    className={`cms-input ${error && !draft.heading.trim() ? "has-error" : ""}`}
                    value={draft.heading}
                    onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
                  />
                </div>
              </div>

              <div className="cms-field">
                <label className="cms-label">Subheading *</label>
                <input
                  className={`cms-input ${error && !draft.subheading.trim() ? "has-error" : ""}`}
                  value={draft.subheading}
                  onChange={(e) => setDraft({ ...draft, subheading: e.target.value })}
                />
              </div>

              <div className="cms-field">
                <label className="cms-label">Description</label>
                <textarea
                  className="cms-textarea"
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </div>

              <div className="cms-field">
                <label className="cms-label">Highlight Pills</label>
                <TagInput
                  values={draft.highlights}
                  onChange={(highlights) => setDraft({ ...draft, highlights })}
                  placeholder="Add highlight and press Enter"
                />
              </div>

              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <ToggleSwitch
                  checked={draft.isAvailable}
                  onChange={(isAvailable) => setDraft({ ...draft, isAvailable })}
                  label="Show availability badge"
                />
                {draft.isAvailable ? (
                  <input
                    className="cms-input"
                    style={{ flex: 1, minWidth: 220 }}
                    value={draft.availabilityText}
                    onChange={(e) => setDraft({ ...draft, availabilityText: e.target.value })}
                    placeholder="Availability text"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Imagery</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <ImagePickerField
                label="Profile Image"
                value={draft.profileImage}
                onChange={(profileImage) => setDraft({ ...draft, profileImage })}
              />
              <ImagePickerField
                label="Background Shape / Image"
                value={draft.backgroundImage}
                onChange={(backgroundImage) => setDraft({ ...draft, backgroundImage })}
              />
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Call-to-Action Buttons</h2>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    ctaButtons: [
                      ...draft.ctaButtons,
                      {
                        id: `cta-${Date.now()}`,
                        label: "New Action",
                        url: "#",
                        variant: "secondary",
                      },
                    ],
                  })
                }
              >
                <Plus size={13} /> Add CTA
              </button>
            </div>
            <div className="cms-card-body cms-stack">
              {draft.ctaButtons.map((btn, idx) => (
                <div key={btn.id} style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 120px auto", gap: 8, alignItems: "center" }}>
                  <input
                    className="cms-input"
                    value={btn.label}
                    placeholder="Label"
                    onChange={(e) => {
                      const next = [...draft.ctaButtons];
                      next[idx] = { ...btn, label: e.target.value };
                      setDraft({ ...draft, ctaButtons: next });
                    }}
                  />
                  <input
                    className="cms-input"
                    value={btn.url}
                    placeholder="URL"
                    onChange={(e) => {
                      const next = [...draft.ctaButtons];
                      next[idx] = { ...btn, url: e.target.value };
                      setDraft({ ...draft, ctaButtons: next });
                    }}
                  />
                  <select
                    className="cms-select"
                    value={btn.variant}
                    onChange={(e) => {
                      const next = [...draft.ctaButtons];
                      next[idx] = { ...btn, variant: e.target.value as "primary" | "secondary" };
                      setDraft({ ...draft, ctaButtons: next });
                    }}
                  >
                    <option value="primary">Primary</option>
                    <option value="secondary">Secondary</option>
                  </select>
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost cms-btn-icon"
                    aria-label="Remove CTA"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        ctaButtons: draft.ctaButtons.filter((b) => b.id !== btn.id),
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
              <h2 className="cms-card-title">Social Links</h2>
              <button
                type="button"
                className="cms-btn cms-btn-secondary cms-btn-sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    socialLinks: [
                      ...draft.socialLinks,
                      {
                        id: `hsoc-${Date.now()}`,
                        platform: "Website",
                        label: "Website",
                        url: "https://",
                        visible: true,
                      },
                    ],
                  })
                }
              >
                <Plus size={13} /> Add Link
              </button>
            </div>
            <div className="cms-card-body cms-stack">
              {draft.socialLinks.map((soc, idx) => (
                <div key={soc.id} style={{ display: "grid", gridTemplateColumns: "110px 1fr auto auto", gap: 8, alignItems: "center" }}>
                  <input
                    className="cms-input"
                    value={soc.label}
                    onChange={(e) => {
                      const next = [...draft.socialLinks];
                      next[idx] = { ...soc, label: e.target.value, platform: e.target.value };
                      setDraft({ ...draft, socialLinks: next });
                    }}
                  />
                  <input
                    className="cms-input"
                    value={soc.url}
                    onChange={(e) => {
                      const next = [...draft.socialLinks];
                      next[idx] = { ...soc, url: e.target.value };
                      setDraft({ ...draft, socialLinks: next });
                    }}
                  />
                  <ToggleSwitch
                    checked={soc.visible}
                    onChange={(visible) => {
                      const next = [...draft.socialLinks];
                      next[idx] = { ...soc, visible };
                      setDraft({ ...draft, socialLinks: next });
                    }}
                  />
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost cms-btn-icon"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        socialLinks: draft.socialLinks.filter((s) => s.id !== soc.id),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Hero Card Preview */}
        <div className="cms-card" style={{ position: "sticky", top: 80 }}>
          <div className="cms-card-header">
            <h2 className="cms-card-title">Live Section Preview</h2>
          </div>
          <div className="cms-card-body">
            <div className="cms-preview-box">
              {draft.isAvailable ? (
                <span className="cms-badge cms-badge-success" style={{ marginBottom: 10 }}>
                  ● {draft.availabilityText}
                </span>
              ) : null}
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--cms-brand)", marginBottom: 6 }}>
                {draft.displayTitle}
              </div>
              <h3 style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.2 }}>{draft.heading}</h3>
              <p style={{ fontSize: 13.5, marginTop: 6 }}>{draft.subheading}</p>
              {draft.profileImage ? (
                <img
                  src={draft.profileImage}
                  alt="Hero preview"
                  style={{ width: "100%", maxHeight: 180, objectFit: "contain", marginTop: 14, borderRadius: 8, background: "var(--cms-surface)", padding: 8, border: "1px solid var(--cms-border)" }}
                />
              ) : null}
              <div className="cms-row" style={{ marginTop: 12 }}>
                {draft.ctaButtons.map((btn) => (
                  <span
                    key={btn.id}
                    className={`cms-btn cms-btn-sm ${btn.variant === "primary" ? "cms-btn-primary" : "cms-btn-secondary"}`}
                    style={{ pointerEvents: "none" }}
                  >
                    {btn.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(state.hero)} onSave={handleSave} />
    </div>
  );
}
