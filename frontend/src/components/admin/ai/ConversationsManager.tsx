"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Search, ThumbsDown, ThumbsUp } from "lucide-react";
import { useCms } from "@/lib/cms";
import { INITIAL_CONVERSATIONS } from "@/lib/ai/mockData";
import type { DetectedLanguage } from "@/types/ai";
import { formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

export function ConversationsManager() {
  const { setActiveSection, notify } = useCms();
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<DetectedLanguage | "All">("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "answered" | "unanswered">("all");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CONVERSATIONS[0]?.id ?? "");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_CONVERSATIONS.filter((c) => {
      const matchQ = !q || c.firstQuestion.toLowerCase().includes(q);
      const matchL = langFilter === "All" || c.language === langFilter;
      const matchS = statusFilter === "all" || c.status === statusFilter;
      return matchQ && matchL && matchS;
    });
  }, [search, langFilter, statusFilter]);

  const active = filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 07 / CORRESPONDENCE · [ {String(filtered.length).padStart(2, "0")} THREADS ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Conversations
          </h1>
        </div>
      </div>

      <div className="ai-toolbar" style={{ borderBottom: 0, paddingBottom: 0 }}>
        <div className="ai-toolbar-search">
          <Search size={14} />
          <input
            className="ai-underline-input"
            placeholder="Search visitor questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="ai-ruled-select"
          style={{ width: 140 }}
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as DetectedLanguage | "All")}
        >
          <option value="All">All Languages</option>
          <option value="English">English</option>
          <option value="Hindi">Hindi</option>
          <option value="Hinglish">Hinglish</option>
        </select>
        <select
          className="ai-ruled-select"
          style={{ width: 140 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | "answered" | "unanswered")}
        >
          <option value="all">All Status</option>
          <option value="answered">Answered</option>
          <option value="unanswered">Unanswered</option>
        </select>
      </div>

      <div className="ai-conv-grid">
        <div className="ai-conv-list">
          {filtered.map((conv, idx) => (
            <button
              key={conv.id}
              type="button"
              className={`ai-conv-row ${active?.id === conv.id ? "is-active" : ""}`}
              onClick={() => setSelectedId(conv.id)}
            >
              <div className="cms-row" style={{ justifyContent: "space-between", fontSize: 10 }}>
                <span className="ai-mono-meta">
                  {String(idx + 1).padStart(2, "0")} // {conv.language}
                </span>
                <span className="ai-mono-meta">{formatRelativeTime(conv.createdAt)}</span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--cms-text)", lineHeight: 1.35 }}>
                {conv.firstQuestion}
              </div>
              <div className="cms-row" style={{ gap: 8 }}>
                {conv.status === "unanswered" ? (
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--cms-brand)", letterSpacing: "0.06em" }}>
                    ● KNOWLEDGE GAP
                  </span>
                ) : null}
                {conv.feedback === "up" ? (
                  <ThumbsUp size={12} style={{ color: "var(--cms-success)" }} />
                ) : conv.feedback === "down" ? (
                  <ThumbsDown size={12} style={{ color: "var(--cms-danger)" }} />
                ) : null}
              </div>
            </button>
          ))}
        </div>

        {/* Right Editorial Transcript Pane */}
        <div style={{ padding: "20px 0 20px 24px" }} className="cms-stack">
          {!active ? (
            <p className="ai-mono-meta">No threads match your filters.</p>
          ) : (
            <div className="cms-stack" style={{ gap: 20 }}>
              <div className="cms-row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 10, paddingBottom: 12, borderBottom: "1px solid var(--cms-border)" }}>
                <span className="ai-mono-meta">
                  LANG: {active.language.toUpperCase()} · {active.messageCount} MSGS ·{" "}
                  {formatRelativeTime(active.createdAt)}
                </span>
                {active.status === "unanswered" ? (
                  <button
                    type="button"
                    className="cms-btn cms-btn-secondary cms-btn-sm"
                    onClick={() => {
                      setActiveSection("ai-knowledge");
                      notify("Close knowledge gap", "Add an entry to answer this topic.");
                    }}
                  >
                    Add to Knowledge Index <ArrowRight size={13} />
                  </button>
                ) : null}
              </div>

              <div className="cms-stack" style={{ gap: 16 }}>
                {active.messages.map((msg) => (
                  <div key={msg.id} className={`ai-msg is-${msg.role}`}>
                    <div className="ai-msg-bubble">{msg.content}</div>
                    {msg.feedbackNote ? (
                      <div style={{ fontSize: 12.5, fontStyle: "italic", color: "var(--cms-danger)", paddingLeft: 14 }}>
                        “{msg.feedbackNote}”
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
