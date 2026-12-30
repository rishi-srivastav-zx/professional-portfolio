"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Coffee,
  Eye,
  Mail,
  MailOpen,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  contactService,
  isPaymentLead,
  type ContactLead,
} from "@/api/services/contact/contact.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import { useCms } from "@/lib/cms";
import { ConfirmDialog, Drawer, EmptyState } from "./AdminPrimitives";

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function FormLeadsManager() {
  const { notify } = useCms();
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<
    "all" | "payment" | "contact" | "unread" | "read"
  >("all");
  const [selected, setSelected] = useState<ContactLead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactLead | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await contactService.list();
      setLeads(res.items);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const payment = isPaymentLead(lead);
      if (filter === "payment" && !payment) return false;
      if (filter === "contact" && payment) return false;
      if (filter === "unread" && lead.isRead) return false;
      if (filter === "read" && !lead.isRead) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.message.toLowerCase().includes(q)
      );
    });
  }, [leads, query, filter]);

  const handleToggleRead = async (lead: ContactLead) => {
    try {
      const updated = await contactService.toggleRead(lead.id);
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setUnreadCount((prev) => (updated.isRead ? Math.max(0, prev - 1) : prev + 1));
      if (selected?.id === updated.id) setSelected(updated);
      notify(
        updated.isRead ? "Marked as read" : "Marked as unread",
        lead.name,
        "info",
      );
    } catch (err) {
      notify("Update failed", getErrorMessage(err), "error");
    }
  };

  const handleDelete = async (lead: ContactLead) => {
    try {
      await contactService.remove(lead.id);
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      if (!lead.isRead) setUnreadCount((prev) => Math.max(0, prev - 1));
      if (selected?.id === lead.id) setSelected(null);
      setDeleteTarget(null);
      notify("Lead deleted", `Removed message from ${lead.name}.`, "info");
    } catch (err) {
      notify("Delete failed", getErrorMessage(err), "error");
    }
  };

  const readCount = Math.max(0, leads.length - unreadCount);
  const paymentCount = useMemo(
    () => leads.filter((lead) => isPaymentLead(lead)).length,
    [leads],
  );

  return (
    <div className="cms-stack" style={{ gap: 16 }}>
      <div className="cms-page-head" style={{ marginBottom: 0, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="cms-page-title">Form Leads</h1>
          <p className="cms-page-desc">
            Messages submitted from the public contact form are stored in PostgreSQL and shown here.
          </p>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void fetchLeads()}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? "cms-spin" : undefined} />
          Reload
        </button>
      </div>

      {/* Stats */}
      <div className="cms-grid cms-grid-4" style={{ gap: 12 }}>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Total Leads</span>
          <strong className="cms-blog-stat-value">{leads.length}</strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Payment Leads</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-info)" }}>
            {paymentCount}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Unread</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-warning)" }}>
            {unreadCount}
          </strong>
        </div>
        <div className="cms-blog-stat">
          <span className="cms-blog-stat-label">Read</span>
          <strong className="cms-blog-stat-value" style={{ color: "var(--cms-success)" }}>
            {readCount}
          </strong>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200, maxWidth: 340 }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 12, color: "var(--cms-text-muted)" }} />
            <input
              className="cms-input"
              style={{ paddingLeft: 32 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, phone, or message..."
            />
          </div>
          <select
            className="cms-select"
            style={{ width: 170 }}
            value={filter}
            onChange={(e) =>
              setFilter(
                e.target.value as
                  | "all"
                  | "payment"
                  | "contact"
                  | "unread"
                  | "read",
              )
            }
          >
            <option value="all">All leads</option>
            <option value="payment">Payment leads</option>
            <option value="contact">Contact leads</option>
            <option value="unread">Unread only</option>
            <option value="read">Read only</option>
          </select>
        </div>

        {error ? (
          <div style={{ padding: 24, color: "var(--cms-danger)", fontSize: 13.5 }}>
            <strong>Unable to load form leads:</strong> {error}
          </div>
        ) : loading ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--cms-text-muted)", fontSize: 13.5 }}>
            Loading form leads from database...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Mail size={20} />}
            title="No form leads yet"
            description="When visitors submit the public contact form, their messages will appear here."
          />
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Contact</th>
                  <th>Details</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => {
                  const payment = isPaymentLead(lead);
                  return (
                    <tr key={lead.id} style={{ opacity: lead.isRead ? 0.85 : 1 }}>
                      <td style={{ fontWeight: lead.isRead ? 500 : 700, whiteSpace: "nowrap" }}>
                        {lead.name}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span
                          className={`cms-badge ${
                            payment ? "cms-badge-success" : "cms-badge-neutral"
                          }`}
                          style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                          {payment ? <Coffee size={11} /> : <Mail size={11} />}
                          {payment ? "Payment" : "Contact"}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <a
                          href={
                            payment
                              ? `tel:${lead.email.replace(/\s+/g, "")}`
                              : `mailto:${lead.email}`
                          }
                          style={{ color: "var(--cms-info)" }}
                        >
                          {lead.email}
                        </a>
                      </td>
                      <td>
                        <div
                          style={{
                            maxWidth: 320,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            color: "var(--cms-text-secondary)",
                            fontSize: 12.5,
                          }}
                        >
                          {lead.message}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`cms-badge ${
                            lead.isRead ? "cms-badge-neutral" : "cms-badge-warning"
                          }`}
                        >
                          {lead.isRead ? "Read" : "Unread"}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: "nowrap", color: "var(--cms-text-muted)" }}>
                        {fmtDate(lead.createdAt)}
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          onClick={() => setSelected(lead)}
                          title="View details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          onClick={() => void handleToggleRead(lead)}
                          title={lead.isRead ? "Mark as unread" : "Mark as read"}
                        >
                          {lead.isRead ? <Mail size={14} /> : <MailOpen size={14} />}
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                          style={{ color: "var(--cms-danger)" }}
                          onClick={() => setDeleteTarget(lead)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Detail Drawer */}
      <Drawer
        open={selected !== null}
        title={selected?.name ?? "Lead Details"}
        subtitle={selected ? `${selected.email} · ${fmtDate(selected.createdAt)}` : undefined}
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                style={{ color: "var(--cms-danger)", marginRight: "auto" }}
                onClick={() => setDeleteTarget(selected)}
              >
                <Trash2 size={14} /> Delete
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-secondary"
                onClick={() => void handleToggleRead(selected)}
              >
                {selected.isRead ? <Mail size={14} /> : <Check size={14} />}
                {selected.isRead ? "Mark Unread" : "Mark Read"}
              </button>
              {isPaymentLead(selected) ? (
                <a
                  href={`tel:${selected.email.replace(/\s+/g, "")}`}
                  className="cms-btn cms-btn-primary"
                >
                  <Phone size={14} /> Call Sender
                </a>
              ) : (
                <a
                  href={`mailto:${selected.email}?subject=Re:%20Your%20inquiry`}
                  className="cms-btn cms-btn-primary"
                >
                  Reply via Email
                </a>
              )}
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="cms-stack" style={{ gap: 16 }}>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <span className="cms-label">Name</span>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{selected.name}</div>
              </div>
              <div className="cms-field">
                <span className="cms-label">Status</span>
                <div>
                  <span
                    className={`cms-badge ${
                      selected.isRead ? "cms-badge-neutral" : "cms-badge-warning"
                    }`}
                  >
                    {selected.isRead ? "Read" : "Unread"}
                  </span>
                </div>
              </div>
            </div>
            <div className="cms-grid cms-grid-2">
              <div className="cms-field">
                <span className="cms-label">Lead Type</span>
                <div>
                  <span
                    className={`cms-badge ${
                      isPaymentLead(selected) ? "cms-badge-success" : "cms-badge-neutral"
                    }`}
                  >
                    {isPaymentLead(selected) ? "Payment Lead" : "Contact Lead"}
                  </span>
                </div>
              </div>
              <div className="cms-field">
                <span className="cms-label">
                  {isPaymentLead(selected) ? "Mobile Number" : "Email"}
                </span>
                <a
                  href={
                    isPaymentLead(selected)
                      ? `tel:${selected.email.replace(/\s+/g, "")}`
                      : `mailto:${selected.email}`
                  }
                  style={{ fontSize: 14, color: "var(--cms-info)" }}
                >
                  {selected.email}
                </a>
              </div>
            </div>
            <div className="cms-field">
              <span className="cms-label">Message</span>
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: "1px solid var(--cms-border)",
                  background: "var(--cms-surface-subtle)",
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  whiteSpace: "pre-wrap",
                }}
              >
                {selected.message}
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete form lead?"
        description={`Permanently delete the message from "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
        }}
      />
    </div>
  );
}
