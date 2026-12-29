"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import {
  fetchAiConfig,
  fetchIngestionJobs,
  fetchKnowledgeBaseStats,
  getAiErrorMessage,
  triggerBulkCmsSync,
  type BackendIngestionJob,
  type BackendKnowledgeBaseStats,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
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
  const [stats, setStats] = useState<BackendKnowledgeBaseStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<BackendIngestionJob[]>([]);
  const [modelMeta, setModelMeta] = useState<string>("LLM // LOADING · EMBED // LOADING");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, jobsRes, cfgRes] = await Promise.all([
        fetchKnowledgeBaseStats(),
        fetchIngestionJobs({ page: 1, limit: 5 }),
        fetchAiConfig().catch(() => null),
      ]);
      setStats(statsRes);
      setRecentJobs(jobsRes.data);
      if (cfgRes) {
        setModelMeta(
          `LLM // ${cfgRes.config.llmModel.toUpperCase()} · EMBED // ${cfgRes.config.embeddingModel.toUpperCase()} (${cfgRes.config.embeddingDimensions}D)`,
        );
      }
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load AI overview statistics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleBulkSync = async () => {
    setSyncing(true);
    try {
      const res = await triggerBulkCmsSync(false);
      notify(
        "CMS Sync complete",
        `Indexed ${res.data.indexed}, skipped ${res.data.skipped}, unpublished ${res.data.unpublished}.`,
      );
      await loadData();
    } catch (err) {
      notify("CMS Sync failed", getAiErrorMessage(err, "Unable to sync CMS sources."), "error");
    } finally {
      setSyncing(false);
    }
  };

  const totalSources = (stats?.sources.total ?? 0) + (stats?.documents.total ?? 0);
  const totalChunks = stats?.chunks.active ?? 0;
  const failedJobs = stats?.jobs.failed ?? 0;
  const syncPct =
    stats && stats.sources.total > 0
      ? Math.round((stats.sources.indexed / stats.sources.total) * 100)
      : 0;

  return (
    <div className="ai-chapter">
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
              {loading ? "…" : `${syncPct}% SYNCED`}
            </div>
          </div>
          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            disabled={syncing || loading}
            onClick={handleBulkSync}
          >
            <RefreshCw size={13} className={syncing ? "ai-spin" : ""} />{" "}
            {syncing ? "Syncing…" : "Sync CMS"}
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-sm"
            onClick={() => setActiveSection("ai-knowledge")}
          >
            Manage Sources
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid rgba(220,38,38,0.25)",
            background: "rgba(220,38,38,0.06)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

      <div className="ai-cover-spread">
        <div className="cms-stack" style={{ gap: 20 }}>
          <p className="ai-cover-statement">
            <span className="ai-pen-underline">{loading ? "—" : totalChunks}</span> active vector
            chunks across {loading ? "—" : totalSources} sources, ready for English, Hindi &amp;
            Hinglish retrieval.
          </p>

          <div className="cms-row" style={{ gap: 28, flexWrap: "wrap", paddingTop: 4 }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.03em", color: "var(--cms-text)" }}>
                {loading ? "—" : stats?.sources.published ?? 0}
              </div>
              <div className="ai-mono-meta">Published sources</div>
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.03em", color: "var(--cms-text)" }}>
                {loading ? "—" : stats?.documents.indexed ?? 0}
              </div>
              <div className="ai-mono-meta">Indexed documents</div>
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
                {loading ? "—" : failedJobs > 0 ? `${failedJobs} ERR` : "OK"}
              </div>
              <div className="ai-mono-meta">Pipeline health</div>
            </div>
          </div>

          <div className="ai-mono-meta" style={{ paddingTop: 8, borderTop: "1px solid var(--cms-border)" }}>
            {modelMeta}
            {stats?.jobs.lastSuccessfulSyncAt
              ? ` · LAST SYNC // ${formatRelativeTime(stats.jobs.lastSuccessfulSyncAt).toUpperCase()}`
              : ""}
          </div>
        </div>

        <aside className="cms-stack" style={{ gap: 14 }}>
          <div className="ai-mono-meta" style={{ borderBottom: "1px solid var(--cms-border)", paddingBottom: 8 }}>
            RECENT ACTIVITY
          </div>
          {loading ? (
            <div className="ai-mono-meta">Loading recent jobs…</div>
          ) : recentJobs.length === 0 ? (
            <div className="ai-mono-meta">No synchronization jobs yet. Click Sync CMS to begin.</div>
          ) : (
            <div className="cms-stack" style={{ gap: 12 }}>
              {recentJobs.map((job) => (
                <div
                  key={job.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: 10,
                    alignItems: "baseline",
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--cms-border)",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 550, color: "var(--cms-text)" }}>
                      {job.sourceTitle}
                    </div>
                    <div className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                      {job.sourceType} · {job.stage} · {job.status}
                    </div>
                  </div>
                  <span className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                    {formatRelativeTime(job.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Chapter Directory Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 12,
          borderTop: "1px solid var(--cms-border)",
          paddingTop: 22,
        }}
      >
        {CHAPTER_LINKS.map((item) => (
          <button
            key={item.target}
            type="button"
            className="ai-chapter-link"
            onClick={() => setActiveSection(item.target)}
          >
            <div className="cms-row" style={{ justifyContent: "space-between", width: "100%" }}>
              <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                {item.num} / {item.meta}
              </span>
              <ArrowRight size={13} style={{ color: "var(--cms-info)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--cms-text)" }}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
