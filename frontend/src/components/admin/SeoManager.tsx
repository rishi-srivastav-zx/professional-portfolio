"use client";

import { useState } from "react";
import { Globe, Save } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { SeoPageConfig } from "@/types/cms";
import { ImagePickerField, TagInput, ToggleSwitch, UnsavedBar } from "./AdminPrimitives";

export function SeoManager() {
  const { state, updateSeoPage } = useCms();
  const [selectedId, setSelectedId] = useState(state.seoPages[0]?.id ?? "");
  const current = state.seoPages.find((p) => p.id === selectedId) ?? state.seoPages[0];
  const [draft, setDraft] = useState<SeoPageConfig>(current);

  const selectPage = (id: string) => {
    const next = state.seoPages.find((p) => p.id === id);
    if (!next) return;
    setSelectedId(id);
    setDraft(next);
  };

  const dirty = JSON.stringify(draft) !== JSON.stringify(current);

  const handleSave = () => {
    if (!draft.seoTitle.trim()) return;
    updateSeoPage(draft);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">SEO Manager</h1>
          <p className="cms-page-desc">
            Configure per-page metadata, Open Graph tags, canonical URLs, and indexing rules.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
          <Save size={14} /> Save SEO
        </button>
      </div>

      {/* Page Selector Pills */}
      <div className="cms-row">
        {state.seoPages.map((page) => (
          <button
            key={page.id}
            type="button"
            className={`cms-btn ${page.id === selectedId ? "cms-btn-primary" : "cms-btn-secondary"}`}
            onClick={() => selectPage(page.id)}
          >
            <Globe size={14} />
            {page.pageName} ({page.path})
          </button>
        ))}
      </div>

      <div className="cms-split">
        <div className="cms-stack">
          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Search Metadata</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <div className="cms-field">
                <div className="cms-label-row">
                  <label className="cms-label">SEO Title</label>
                  <span className="cms-hint" style={{ color: draft.seoTitle.length > 60 ? "var(--cms-warning)" : undefined }}>
                    {draft.seoTitle.length} / 60 chars
                  </span>
                </div>
                <input
                  className="cms-input"
                  value={draft.seoTitle}
                  onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                />
              </div>

              <div className="cms-field">
                <div className="cms-label-row">
                  <label className="cms-label">Meta Description</label>
                  <span className="cms-hint" style={{ color: draft.metaDescription.length > 160 ? "var(--cms-warning)" : undefined }}>
                    {draft.metaDescription.length} / 160 chars
                  </span>
                </div>
                <textarea
                  className="cms-textarea"
                  value={draft.metaDescription}
                  onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
                />
              </div>

              <div className="cms-field">
                <label className="cms-label">Keywords</label>
                <TagInput values={draft.keywords} onChange={(keywords) => setDraft({ ...draft, keywords })} />
              </div>

              <div className="cms-field">
                <label className="cms-label">Canonical URL</label>
                <input
                  className="cms-input"
                  value={draft.canonicalUrl}
                  onChange={(e) => setDraft({ ...draft, canonicalUrl: e.target.value })}
                />
              </div>

              <div className="cms-row" style={{ gap: 24 }}>
                <ToggleSwitch
                  checked={draft.robotsIndex}
                  onChange={(robotsIndex) => setDraft({ ...draft, robotsIndex })}
                  label="Allow indexing (index)"
                />
                <ToggleSwitch
                  checked={draft.robotsFollow}
                  onChange={(robotsFollow) => setDraft({ ...draft, robotsFollow })}
                  label="Follow links (follow)"
                />
              </div>
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Open Graph / Social Sharing</h2>
            </div>
            <div className="cms-card-body cms-stack">
              <div className="cms-field">
                <label className="cms-label">OG Title</label>
                <input className="cms-input" value={draft.ogTitle} onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })} />
              </div>
              <div className="cms-field">
                <label className="cms-label">OG Description</label>
                <textarea className="cms-textarea" style={{ minHeight: 72 }} value={draft.ogDescription} onChange={(e) => setDraft({ ...draft, ogDescription: e.target.value })} />
              </div>
              <ImagePickerField label="Social Sharing Image" value={draft.ogImage} onChange={(ogImage) => setDraft({ ...draft, ogImage })} />
            </div>
          </div>
        </div>

        {/* Live Search + Social Preview */}
        <div className="cms-stack" style={{ position: "sticky", top: 80 }}>
          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Google Search Preview</h2>
            </div>
            <div className="cms-card-body">
              <div className="cms-seo-serp">
                <div style={{ fontSize: 12, color: "#4d5156", marginBottom: 4 }}>
                  {draft.canonicalUrl || `https://example.com${draft.path}`}
                </div>
                <div style={{ fontSize: 18, color: "#1a0dab", lineHeight: 1.3, marginBottom: 5 }}>
                  {draft.seoTitle || "Page Title"}
                </div>
                <div style={{ fontSize: 13, color: "#4d5156", lineHeight: 1.45 }}>
                  {draft.metaDescription || "Meta description preview..."}
                </div>
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: "var(--cms-text-muted)" }}>
                Robots: <code>{draft.robotsIndex ? "index" : "noindex"}, {draft.robotsFollow ? "follow" : "nofollow"}</code>
              </div>
            </div>
          </div>

          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Social Card Preview</h2>
            </div>
            <div className="cms-card-body">
              <div style={{ border: "1px solid var(--cms-border)", borderRadius: 10, overflow: "hidden", background: "var(--cms-surface-subtle)" }}>
                {draft.ogImage ? (
                  <img src={draft.ogImage} alt="OG preview" style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />
                ) : null}
                <div style={{ padding: 12 }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", color: "var(--cms-text-muted)" }}>
                    {state.settings.domain.replace(/^https?:\/\//, "")}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{draft.ogTitle}</div>
                  <div style={{ fontSize: 12, color: "var(--cms-text-secondary)", marginTop: 2 }}>{draft.ogDescription}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(current)} onSave={handleSave} savingLabel="Save SEO" />
    </div>
  );
}
