"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { ContactContent } from "@/types/cms";
import { ToggleSwitch, UnsavedBar } from "./AdminPrimitives";

export function ContactEditor() {
  const { state, updateContact } = useCms();
  const [draft, setDraft] = useState<ContactContent>(state.contact);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.contact);

  const handleSave = () => {
    if (!draft.email.trim()) return;
    updateContact(draft);
  };

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Contact Information</h1>
          <p className="cms-page-desc">
            Manage direct contact details, availability status, form copy, and social profiles.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
          <Save size={14} /> Save Changes
        </button>
      </div>

      <div className="cms-grid cms-grid-2">
        <div className="cms-card">
          <div className="cms-card-header">
            <h2 className="cms-card-title">Direct Details</h2>
          </div>
          <div className="cms-card-body cms-stack">
            <div className="cms-field">
              <label className="cms-label">Email Address *</label>
              <input type="email" className="cms-input" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Phone</label>
              <input className="cms-input" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Street Address</label>
              <input className="cms-input" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">City / Region</label>
              <input className="cms-input" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Availability Status</label>
              <input className="cms-input" value={draft.availabilityStatus} onChange={(e) => setDraft({ ...draft, availabilityStatus: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <h2 className="cms-card-title">Contact Form & CTA</h2>
          </div>
          <div className="cms-card-body cms-stack">
            <div className="cms-field">
              <label className="cms-label">Form Heading</label>
              <input className="cms-input" value={draft.formHeading} onChange={(e) => setDraft({ ...draft, formHeading: e.target.value })} />
            </div>
            <div className="cms-field">
              <label className="cms-label">Form Description</label>
              <textarea className="cms-textarea" value={draft.formDescription} onChange={(e) => setDraft({ ...draft, formDescription: e.target.value })} />
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <label className="cms-label">CTA Label</label>
                <input className="cms-input" value={draft.ctaLabel} onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })} />
              </div>
              <div className="cms-field">
                <label className="cms-label">CTA URL</label>
                <input className="cms-input" value={draft.ctaUrl} onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="cms-card-title">Social Profiles</h2>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() =>
              setDraft({
                ...draft,
                socialProfiles: [
                  ...draft.socialProfiles,
                  { id: `csoc-${Date.now()}`, platform: "Social", label: "Social", url: "https://", visible: true },
                ],
              })
            }
          >
            <Plus size={13} /> Add Profile
          </button>
        </div>
        <div className="cms-card-body cms-stack">
          {draft.socialProfiles.map((soc, idx) => (
            <div key={soc.id} style={{ display: "grid", gridTemplateColumns: "150px 1fr auto auto", gap: 8, alignItems: "center" }}>
              <input
                className="cms-input"
                value={soc.label}
                onChange={(e) => {
                  const next = [...draft.socialProfiles];
                  next[idx] = { ...soc, label: e.target.value, platform: e.target.value };
                  setDraft({ ...draft, socialProfiles: next });
                }}
              />
              <input
                className="cms-input"
                value={soc.url}
                onChange={(e) => {
                  const next = [...draft.socialProfiles];
                  next[idx] = { ...soc, url: e.target.value };
                  setDraft({ ...draft, socialProfiles: next });
                }}
              />
              <ToggleSwitch
                checked={soc.visible}
                onChange={(visible) => {
                  const next = [...draft.socialProfiles];
                  next[idx] = { ...soc, visible };
                  setDraft({ ...draft, socialProfiles: next });
                }}
              />
              <button
                type="button"
                className="cms-btn cms-btn-ghost cms-btn-icon"
                onClick={() => setDraft({ ...draft, socialProfiles: draft.socialProfiles.filter((s) => s.id !== soc.id) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(state.contact)} onSave={handleSave} />
    </div>
  );
}
