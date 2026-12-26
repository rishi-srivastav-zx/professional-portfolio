"use client";

import { ArrowRight, Plus, RefreshCw } from "lucide-react";
import { useCms } from "@/lib/cms";
import {
  INITIAL_AI_ACTIVITY,
  INITIAL_CONVERSATIONS,
  INITIAL_DOCUMENTS,
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_PROCESSING_JOBS,
} from "@/lib/ai/mockData";
import { formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

const CHAPTER_LINKS = [
  { num: "02", label: "Knowledge Sources", meta: "ARCHIVE", target: "ai-knowledge" as const },
  { num: "03", label: "Documents", meta: "PROOFS", target: "ai-documents" as const },
  { num: "04", label: "Processing Center", meta: "TRANSIT", target: "ai-processing" as const },
  { num: "05", label: "AI Configuration", meta: "NOTEBOOK", target: "ai-settings" as const },
  { num: "06", label: "AI Playground", meta: "SCREENING", target: "ai-playground" as const },
  { num: "07", label: "Conversations", meta: "LOG", target: "ai-conversations" as const },
  { num: "08", label: "Analytics & Feedback", meta: "REPORT", target: "ai-analytics" as const },
];

export function AiOverviewView() {
  const { setActiveSection, notify } = useCms();

  const totalSources = INITIAL_KNOWLEDGE_SOURCES.length + INITIAL_DOCUMENTS.length;
  const totalChunks =
    INITIAL_KNOWLEDGE_SOURCES.reduce((sum, s) => sum + s.chunks, 0) +
    INITIAL_DOCUMENTS.reduce((sum, d) => sum + d.chunks, 0);
  const failedJobs = INITIAL_PROCESSING_JOBS.filter((j) => j.status === "failed").length;
  const syncPct = Math.round(
    (INITIAL_KNOWLEDGE_SOURCES.filter((s) => s.indexStatus === "indexed").length /
      INITIAL_KNOWLEDGE_SOURCES.length) *
      100
  );

  return (
    <div className="ai-chapter">
      {/* Chapter Cover Top Strip */}
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 01 / AI OVERVIEW</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Portfolio Intelligence
          </h1>
        </div>
        <div className="cms-row" style={{ gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="78" height="28" viewBox="0 0 78 28" fill="none" aria-hidden="true">
              <path
                className="ai-curve-path"
                d="M2 24 C20 22, 32 18, 48 11 C60 6, 68 4, 76 2"
                stroke="#1d4ed8"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="76" cy="2" r="2.2" fill="#1d4ed8" />
            </svg>
            <div className="ai-mono-meta" style={{ color: "var(--cms-text)" }}>
              {syncPct}% SYNCED
            </div>
          </div>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => notify("Re-index queued", "All stale sources scheduled (mock).")}
          >
            <RefreshCw size={13} /> Re-index
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-sm"
            onClick={() => setActiveSection("ai-knowledge")}
          >
            <Plus size={13} /> Add Knowledge
          </button>
        </div>
      </div>

      {/* Editorial Cover Spread */}
      <div className="ai-cover-spread">
        <div className="cms-stack" style={{ gap: 20 }}>
          <p className="ai-cover-statement">
            <span className="ai-pen-underline">{totalChunks}</span> vector chunks across{" "}
            {totalSources} sources, ready for English, Hindi &amp; Hinglish retrieval.
          </p>

          <div className="cms-row" style={{ gap: 28, flexWrap: "wrap", paddingTop: 4 }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.03em", color: "var(--cms-text)" }}>
                {144 + INITIAL_CONVERSATIONS.length}
              </div>
              <div className="ai-mono-meta">Conversations · 30d</div>
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.03em", color: "var(--cms-text)" }}>
                91%
              </div>
              <div className="ai-mono-meta">Helpful rate</div>
            </div>
            <div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 650,
                  letterSpacing: "-0.03em",
                  color: failedJobs > 0 ? "var(--cms-danger)" : "var(--cms-success)",
                }}
              >
                {failedJobs > 0 ? `${failedJobs} ERR` : "OK"}
              </div>
              <div className="ai-mono-meta">Pipeline health</div>
            </div>
          </div>

          <div className="ai-mono-meta" style={{ paddingTop: 8, borderTop: "1px solid var(--cms-border)" }}>
            LLM // GPT-4.1-MINI · EMBED // TEXT-EMBEDDING-3-SMALL · MODE // FRONTEND PREVIEW
          </div>
        </div>

        {/* Right Chapter Index Navigation */}
        <nav className="ai-index-nav" aria-label="AI chapters">
          {CHAPTER_LINKS.map((item) => (
            <button
              key={item.num}
              type="button"
              className="ai-index-link"
              onClick={() => setActiveSection(item.target)}
            >
              <span className="ai-index-link-left">
                <span className="ai-index-num">{item.num}</span>
                <span style={{ fontSize: 13.5, fontWeight: 550 }}>{item.label}</span>
              </span>
              <span className="cms-row" style={{ gap: 6 }}>
                <span className="ai-mono-meta" style={{ fontSize: 10 }}>{item.meta}</span>
                <ArrowRight size={13} />
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Unboxed Activity Ledger */}
      <div className="cms-stack" style={{ gap: 8 }}>
        <div className="cms-row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
          <span className="ai-mono-meta">RECENT ACTIVITY // LEDGER</span>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-sm"
            onClick={() => setActiveSection("ai-processing")}
          >
            Open Transit Log <ArrowRight size={13} />
          </button>
        </div>
        <div style={{ borderTop: "1px solid var(--cms-border)" }}>
          {INITIAL_AI_ACTIVITY.map((entry) => (
            <div
              key={entry.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 4px",
                borderBottom: "1px solid var(--cms-border)",
              }}
            >
              <div className="cms-row" style={{ gap: 10, minWidth: 0 }}>
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background:
                      entry.type === "error" ? "var(--cms-brand)" : "var(--cms-info)",
                  }}
                />
                <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--cms-text)" }}>
                  {entry.action}
                </span>
                <span style={{ fontSize: 12.5, color: "var(--cms-text-muted)" }}>
                  — {entry.target}
                </span>
              </div>
              <span className="ai-mono-meta" style={{ whiteSpace: "nowrap" }}>
                {formatRelativeTime(entry.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
