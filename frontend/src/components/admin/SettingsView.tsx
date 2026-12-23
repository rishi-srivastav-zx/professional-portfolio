"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { SiteSettings } from "@/types/cms";
import { ConfirmDialog, ToggleSwitch, UnsavedBar } from "./AdminPrimitives";

export function SettingsView() {
  const { state, updateSettings, resetDemoData } = useCms();
  const [draft, setDraft] = useState<SiteSettings>(state.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(state.settings);

  const handleSave = () => updateSettings(draft);

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Settings</h1>
          <p className="cms-page-desc">
            Global website preferences, feature flags, and demo workspace controls.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
          <Save size={14} /> Save Settings
        </button>
      </div>

      <div className="cms-grid cms-grid-2">
        <div className="cms-card">
          <div className="cms-card-header">
            <h2 className="cms-card-title">General</h2>
          </div>
          <div className="cms-card-body cms-stack">
            <div className="cms-field">
              <label className="cms-label">Site Name</label>
              <input className="cms-input" value={draft.siteName} onChange={(e) => setDraft({ ...draft, siteName: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Tagline</label>
              <input className="cms-input" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Primary Domain</label>
              <input className="cms-input" value={draft.domain} onChange={(e) => setDraft({ ...draft, domain: e.target.value })} />
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">Language</label>
                <input className="cms-input" value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })} />
              </div>
              <div className="cms-field">
                <label className="cms-label">Timezone</label>
                <input className="cms-input" value={draft.timezone} onChange={(e) => setDraft({ ...draft, timezone: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <h2 className="cms-card-title">Feature Controls</h2>
          </div>
          <div className="cms-card-body cms-stack" style={{ gap: 18 }}>
            <ToggleSwitch
              checked={draft.enableAnimations}
              onChange={(enableAnimations) => setDraft({ ...draft, enableAnimations })}
              label="Enable smooth scroll & reveal animations"
            />
            <ToggleSwitch
              checked={draft.enableBlog}
              onChange={(enableBlog) => setDraft({ ...draft, enableBlog })}
              label="Show public blog routes"
            />
            <ToggleSwitch
              checked={draft.maintenanceMode}
              onChange={(maintenanceMode) => setDraft({ ...draft, maintenanceMode })}
              label="Maintenance mode"
            />
            <div className="cms-field">
              <label className="cms-label">Analytics Measurement ID</label>
              <input className="cms-input" value={draft.analyticsId} onChange={(e) => setDraft({ ...draft, analyticsId: e.target.value })} placeholder="G-XXXXXXXXXX" />
            </div>
          </div>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-body" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h3 style={{ fontSize: 14.5, fontWeight: 600 }}>Reset Demo Content</h3>
            <p style={{ fontSize: 12.5, marginTop: 2 }}>
              Restore all CMS sections back to the initial portfolio seed data.
            </p>
          </div>
          <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={14} /> Reset to Defaults
          </button>
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(state.settings)} onSave={handleSave} savingLabel="Save Settings" />

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        description="This will revert all frontend edits made during this session back to the initial Rishi Portfolio content."
        confirmLabel="Reset Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
