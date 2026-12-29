"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import {
  fetchIngestionJobs,
  getAiErrorMessage,
  retryIngestionJobById,
  type BackendIngestionJob,
  type BackendIngestionStage,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
import { formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

const STAGES: BackendIngestionStage[] = ["INGEST", "CHUNK", "EMBED", "INDEX"];

function StageBars({ job }: { job: BackendIngestionJob }) {
  const stageIdx = STAGES.indexOf(job.stage);
  return (
    <div className="ai-stage-bars" title={`Stage: ${job.stage}`}>
      {STAGES.map((stage, i) => {
        let cls = "ai-stage-bar";
        if (job.status === "COMPLETED") cls += " is-done";
        else if (job.status === "FAILED" && i === stageIdx) cls += " is-failed";
        else if (i < stageIdx) cls += " is-done";
        else if (i === stageIdx && job.status === "RUNNING") cls += " is-active";
        return <span key={stage} className={cls} />;
      })}
    </div>
  );
}

export function ProcessingCenterView() {
  const { notify } = useCms();
  const [jobs, setJobs] = useState<BackendIngestionJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"all" | "active" | "failed" | "completed">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setError(null);
    try {
      const res = await fetchIngestionJobs({ page: 1, limit: 50 });
      setJobs(res.data);
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load ingestion jobs."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const hasActiveJobs = jobs.some((j) => j.status === "QUEUED" || j.status === "RUNNING");

  // Gentle polling only while jobs are actively queued/running, cleaned up on unmount
  useEffect(() => {
    if (!hasActiveJobs) return;
    const timer = window.setInterval(() => {
      void loadJobs();
    }, 12_000);
    return () => window.clearInterval(timer);
  }, [hasActiveJobs, loadJobs]);

  const counts = useMemo(
    () => ({
      queued: jobs.filter((j) => j.status === "QUEUED").length,
      running: jobs.filter((j) => j.status === "RUNNING").length,
      failed: jobs.filter((j) => j.status === "FAILED").length,
      completed: jobs.filter((j) => j.status === "COMPLETED").length,
    }),
    [jobs],
  );

  const filtered = useMemo(() => {
    if (tab === "active") return jobs.filter((j) => j.status === "QUEUED" || j.status === "RUNNING");
    if (tab === "failed") return jobs.filter((j) => j.status === "FAILED");
    if (tab === "completed") return jobs.filter((j) => j.status === "COMPLETED");
    return jobs;
  }, [jobs, tab]);

  const retryJob = async (job: BackendIngestionJob) => {
    setRetryingId(job.id);
    try {
      await retryIngestionJobById(job.id);
      notify("Job retried", `${job.sourceTitle} re-processed successfully.`);
      await loadJobs();
    } catch (err) {
      notify("Retry failed", getAiErrorMessage(err, "Unable to retry job."), "error");
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 04 / TRANSIT PIPELINE</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Processing Center
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void loadJobs()}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="ai-transit-rail">
        {[
          { label: "01. QUEUED", val: counts.queued, color: "var(--cms-text)" },
          { label: "02. RUNNING", val: counts.running, color: "var(--cms-info)" },
          { label: "03. COMPLETED", val: counts.completed, color: "var(--cms-success)" },
          {
            label: "04. FAILED",
            val: counts.failed,
            color: counts.failed > 0 ? "var(--cms-danger)" : "var(--cms-text)",
          },
        ].map((node) => (
          <div key={node.label} className="ai-transit-node">
            <span className="ai-mono-meta" style={{ fontSize: 10 }}>{node.label}</span>
            <span style={{ fontSize: 28, fontWeight: 650, color: node.color, lineHeight: 1.1 }}>
              {String(node.val).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>

      <div className="cms-row" style={{ gap: 8, flexWrap: "wrap" }}>
        {(["all", "active", "failed", "completed"] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`cms-btn cms-btn-sm ${tab === t ? "cms-btn-primary" : "cms-btn-secondary"}`}
            onClick={() => setTab(t)}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {error ? (
        <div style={{ color: "var(--cms-danger)", fontSize: 13 }}>{error}</div>
      ) : loading ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading ingestion jobs…
        </div>
      ) : filtered.length === 0 ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          No ingestion jobs match this filter.
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th style={{ width: 28 }} />
                <th>Source</th>
                <th>Type</th>
                <th>Stage</th>
                <th>Status</th>
                <th>Attempts</th>
                <th>Created</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => {
                const expanded = expandedId === job.id;
                const canRetry = job.status === "FAILED" && job.attempts < job.maxAttempts;
                return (
                  <tr
                    key={job.id}
                    onClick={() => setExpandedId(expanded ? null : job.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>{expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--cms-text)" }}>
                        {job.sourceTitle}
                      </div>
                      {job.errorSummary ? (
                        <div style={{ fontSize: 11, color: "var(--cms-danger)" }}>
                          {job.errorSummary}
                        </div>
                      ) : null}
                      {expanded && job.log ? (
                        <pre
                          style={{
                            marginTop: 8,
                            padding: 10,
                            borderRadius: 6,
                            background: "var(--cms-surface-subtle)",
                            fontSize: 11,
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {job.log}
                        </pre>
                      ) : null}
                    </td>
                    <td>
                      <span className="cms-badge">{job.sourceType}</span>
                    </td>
                    <td>
                      <StageBars job={job} />
                    </td>
                    <td>
                      <span
                        className={`cms-badge ${
                          job.status === "COMPLETED"
                            ? "cms-badge-success"
                            : job.status === "FAILED"
                              ? "cms-badge-danger"
                              : "cms-badge-warning"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                      {job.attempts}/{job.maxAttempts}
                    </td>
                    <td className="ai-mono-meta" style={{ fontSize: 11 }}>
                      {formatRelativeTime(job.createdAt)}
                    </td>
                    <td
                      style={{ textAlign: "right" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {canRetry ? (
                        <button
                          type="button"
                          className="cms-btn cms-btn-secondary cms-btn-sm"
                          disabled={retryingId === job.id}
                          onClick={() => void retryJob(job)}
                        >
                          <RefreshCw size={12} className={retryingId === job.id ? "ai-spin" : ""} />{" "}
                          Retry
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
