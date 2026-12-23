"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useCms } from "@/lib/cms";
import type { NavLinkItem, NavigationContent } from "@/types/cms";
import { ToggleSwitch, UnsavedBar } from "./AdminPrimitives";

function moveLink(list: NavLinkItem[], idx: number, dir: -1 | 1): NavLinkItem[] {
  const target = idx + dir;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  return copy.map((item, i) => ({ ...item, order: i + 1 }));
}

export function NavigationEditor() {
  const { state, updateNavigation } = useCms();
  const [draft, setDraft] = useState<NavigationContent>(state.navigation);
  useEffect(() => {
    setDraft(state.navigation);
  }, [state.navigation]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.navigation);

  const handleSave = () => updateNavigation(draft);

  return (
    <div className="cms-stack">
      <div className="cms-page-head" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="cms-page-title">Navigation & Footer</h1>
          <p className="cms-page-desc">
            Manage header menus, ordering, footer description, links, and copyright text.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn-primary" onClick={handleSave} disabled={!dirty}>
          <Save size={14} /> Save Changes
        </button>
      </div>

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="cms-card-title">Header Navigation</h2>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() =>
              setDraft({
                ...draft,
                headerLinks: [
                  ...draft.headerLinks,
                  { id: `nav-${Date.now()}`, label: "New Link", url: "#", visible: true, order: draft.headerLinks.length + 1 },
                ],
              })
            }
          >
            <Plus size={13} /> Add Item
          </button>
        </div>
        <div className="cms-card-body cms-stack">
          <div className="cms-field" style={{ maxWidth: 340 }}>
            <label className="cms-label">Brand Display Name</label>
            <input className="cms-input" value={draft.brandName} onChange={(e) => setDraft({ ...draft, brandName: e.target.value })} />
          </div>
          {draft.headerLinks.map((link, idx) => (
            <div key={link.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto auto", gap: 8, alignItems: "center" }}>
              <input
                className="cms-input"
                value={link.label}
                onChange={(e) => {
                  const next = [...draft.headerLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setDraft({ ...draft, headerLinks: next });
                }}
              />
              <input
                className="cms-input"
                value={link.url}
                onChange={(e) => {
                  const next = [...draft.headerLinks];
                  next[idx] = { ...link, url: e.target.value };
                  setDraft({ ...draft, headerLinks: next });
                }}
              />
              <ToggleSwitch
                checked={link.visible}
                onChange={(visible) => {
                  const next = [...draft.headerLinks];
                  next[idx] = { ...link, visible };
                  setDraft({ ...draft, headerLinks: next });
                }}
              />
              <div className="cms-row" style={{ gap: 2, flexWrap: "nowrap" }}>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === 0} onClick={() => setDraft({ ...draft, headerLinks: moveLink(draft.headerLinks, idx, -1) })}><ArrowUp size={13} /></button>
                <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" disabled={idx === draft.headerLinks.length - 1} onClick={() => setDraft({ ...draft, headerLinks: moveLink(draft.headerLinks, idx, 1) })}><ArrowDown size={13} /></button>
              </div>
              <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" onClick={() => setDraft({ ...draft, headerLinks: draft.headerLinks.filter((l) => l.id !== link.id) })}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="cms-card-title">Footer Content</h2>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() =>
              setDraft({
                ...draft,
                footerLinks: [
                  ...draft.footerLinks,
                  { id: `fnav-${Date.now()}`, label: "Footer Link", url: "#", visible: true, order: draft.footerLinks.length + 1 },
                ],
              })
            }
          >
            <Plus size={13} /> Add Footer Link
          </button>
        </div>
        <div className="cms-card-body cms-stack">
          <div className="cms-field">
            <label className="cms-label">Footer Description</label>
            <textarea className="cms-textarea" style={{ minHeight: 72 }} value={draft.footerDescription} onChange={(e) => setDraft({ ...draft, footerDescription: e.target.value })} />
          </div>
          {draft.footerLinks.map((link, idx) => (
            <div key={link.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: 8, alignItems: "center" }}>
              <input
                className="cms-input"
                value={link.label}
                onChange={(e) => {
                  const next = [...draft.footerLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setDraft({ ...draft, footerLinks: next });
                }}
              />
              <input
                className="cms-input"
                value={link.url}
                onChange={(e) => {
                  const next = [...draft.footerLinks];
                  next[idx] = { ...link, url: e.target.value };
                  setDraft({ ...draft, footerLinks: next });
                }}
              />
              <ToggleSwitch
                checked={link.visible}
                onChange={(visible) => {
                  const next = [...draft.footerLinks];
                  next[idx] = { ...link, visible };
                  setDraft({ ...draft, footerLinks: next });
                }}
              />
              <button type="button" className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm" onClick={() => setDraft({ ...draft, footerLinks: draft.footerLinks.filter((l) => l.id !== link.id) })}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          <div className="cms-field">
            <label className="cms-label">Copyright Text</label>
            <input className="cms-input" value={draft.copyrightText} onChange={(e) => setDraft({ ...draft, copyrightText: e.target.value })} />
          </div>
        </div>
      </div>

      <UnsavedBar dirty={dirty} onCancel={() => setDraft(state.navigation)} onSave={handleSave} />
    </div>
  );
}
