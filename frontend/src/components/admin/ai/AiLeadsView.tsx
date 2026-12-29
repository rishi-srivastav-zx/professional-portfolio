"use client";

import { useCallback, useEffect, useState } from "react";
import { Phone, RefreshCw, Search, Trash2, UserCheck } from "lucide-react";
import {
  deleteAiLeadById,
  fetchAiLeads,
  getAiErrorMessage,
  type BackendAiLead,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
import { ConfirmDialog, EmptyState, formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

export function AiLeadsView() {
  const { notify } = useCms();
  const [leads, setLeads] = useState<BackendAiLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<BackendAiLead | null>(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAiLeads({
        page: 1,
        limit: 50,
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setLeads(res.data);
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load AI leads."));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadLeads(), 180);
    return () => window.clearTimeout(t);
  }, [loadLeads]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAiLeadById(deleteTarget.id);
      notify("Lead deleted", `Removed AI lead "${deleteTarget.visitorName ?? "Visitor"}".`);
      setDeleteTarget(null);
      await loadLeads();
    } catch (err) {
      notify("Delete failed", getAiErrorMessage(err, "Unable to delete AI lead."), "error");
    }
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            AI LEADS · [ {String(leads.length).padStart(2, "0")} CAPTURED ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            AI Leads
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void loadLeads()}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="ai-toolbar">
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Search by name, phone, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <div style={{ color: "var(--cms-danger)", fontSize: 13 }}>{error}</div>
      ) : loading ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading AI leads…
        </div>
      ) : leads.length === 0 ? (
        <EmptyState
          icon={<UserCheck size={20} />}
          title="No AI leads captured yet"
          description="When visitors chat with your portfolio AI and share their name or phone number, they will appear here automatically."
        />
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Visitor Name</th>
                <th>Phone Number</th>
                <th>First Message</th>
                <th>Messages</th>
                <th>Last Active</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td style={{ fontWeight: 600, color: "var(--cms-text)" }}>
                    {lead.visitorName || "—"}
                  </td>
                  <td>
                    {lead.visitorPhone ? (
                      <a
                        href={`tel:${lead.visitorPhone.replace(/\s+/g, "")}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          color: "var(--cms-info)",
                          fontWeight: 550,
                          textDecoration: "none",
                        }}
                      >
                        <Phone size={12} /> {lead.visitorPhone}
                      </a>
                    ) : (
                      <span className="ai-mono-meta" style={{ fontSize: 11 }}>
                        Not shared yet
                      </span>
                    )}
                  </td>
                  <td style={{ maxWidth: 280, fontSize: 12.5, color: "var(--cms-text-muted)" }}>
                    {lead.firstQuestion}
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {lead.messageCount}
                  </td>
                  <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                    {formatRelativeTime(lead.updatedAt)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon"
                      title="Delete lead"
                      onClick={() => setDeleteTarget(lead)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete AI lead?"
        description={`This deletes "${deleteTarget?.visitorName ?? "Visitor"}" and their chat thread.`}
        confirmLabel="Delete Lead"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
