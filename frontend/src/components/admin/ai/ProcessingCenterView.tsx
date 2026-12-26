"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import { useCms } from "@/lib/cms";
import { INITIAL_PROCESSING_JOBS } from "@/lib/ai/mockData";
import type { JobStage, ProcessingJob } from "@/types/ai";
import { formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

const STAGES: JobStage[] = ["ingest", "chunk", "embed", "index"];

function StageBars({ job }: { job: ProcessingJob }) {
  const stageIdx = STAGES.indexOf(job.stage);
  return (
    <div className="ai-stage-bars" title={`Stage: ${job.stage}`}>
      {STAGES.map((stage, i) => {
        let cls = "ai-stage-bar";
        if (job.status === "completed") cls += " is-done";
        else if (job.status === "failed" && i === stageIdx) cls += " is-failed";
        else if (i < stageIdx) cls += " is-done";
        else if (i === stageIdx && job.status === "running") cls += " is-active";
        return <span key={stage} className={cls} />;
      })}
    </div>
  );
}

export function ProcessingCenterView() {
  const { notify } = useCms();
  const [jobs, setJobs] = useState<ProcessingJob[]>(INITIAL_PROCESSING_JOBS);
  const [tab, setTab] = useState<"all" | "active" | "failed" | "completed">("all");
  const [expandedId, setExpandedId] = useState<string | null>("J-1041");

  const counts = useMemo(
    () => ({
      queued: jobs.filter((j) => j.status === "queued").length,
      running: jobs.filter((j) => j.status === "running").length,
      failed: jobs.filter((j) => j.status === "failed").length,
      completed: jobs.filter((j) => j.status === "completed").length,
    }),
    [jobs]
  );

  const filtered = useMemo(() => {
    if (tab === "active") return jobs.filter((j) => j.status === "queued" || j.status === "running");
    if (tab === "failed") return jobs.filter((j) => j.status === "failed");
    if (tab === "completed") return jobs.filter((j) => j.status === "completed");
    return jobs;
  }, [jobs, tab]);

  const retryJob = (id: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              status: "completed",
              stage: "index",
              attempts: j.attempts + 1,
              errorSummary: undefined,
              duration: "5s",
              log: `${j.log}\n[Retry] Completed pipeline cleanly.`,
            }
          : j
      )
    );
    notify("Job retried", `${id} completed (mock).`);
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
        {counts.failed > 0 ? (
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-sm"
            onClick={() => {
              setJobs((prev) =>
                prev.map((j) =>
                  j.status === "failed"
                    ? { ...j, status: "completed", stage: "index", errorSummary: undefined }
                    : j
                )
              );
              notify("Retried all", "All failed jobs completed (mock).");
            }}
          >
            <RefreshCw size={13} /> Retry All Failed ({counts.failed})
          </button>
        ) : null}
      </div>

      {/* Horizontal Transit Rail */}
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

      <div className="ai-tabs">
        {(
          [
            ["all", `ALL (${jobs.length})`],
            ["active", `ACTIVE (${counts.queued + counts.running})`],
            ["failed", `FAILED (${counts.failed})`],
            ["completed", `COMPLETED (${counts.completed})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`ai-tab ${tab === id ? "is-active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chronological Expandable Timeline Feed */}
      <div style={{ borderTop: "1px solid var(--cms-border)" }}>
        {filtered.map((job) => {
          const isOpen = expandedId === job.id;
          return (
            <div key={job.id} className="ai-job-row">
              <div className="ai-job-head">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : job.id)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    background: "transparent",
                    border: 0,
                    padding: 0,
                    cursor: "pointer",
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 12,
                    color: "var(--cms-text-secondary)",
                  }}
                >
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  {job.id}
                </button>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--cms-text)" }}>
                    {job.sourceTitle}
                  </div>
                  <div className="ai-mono-meta" style={{ fontSize: 10 }}>
                    {job.sourceType} // {job.triggeredBy} · {formatRelativeTime(job.createdAt)}
                  </div>
                </div>
                <div className="ai-job-hide-sm">
                  <StageBars job={job} />
                </div>
                <div className="ai-job-hide-sm">
                  <span
                    className={`cms-badge ${
                      job.status === "completed"
                        ? "cms-badge-success"
                        : job.status === "failed"
                          ? "cms-badge-danger"
                          : "cms-badge-info"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  {job.status === "failed" ? (
                    <button
                      type="button"
                      className="cms-btn cms-btn-secondary cms-btn-sm"
                      onClick={() => retryJob(job.id)}
                    >
                      Retry
                    </button>
                  ) : (
                    <span className="ai-mono-meta">{job.duration}</span>
                  )}
                </div>
              </div>
              {isOpen ? (
                <div style={{ marginTop: 12 }}>
                  {job.errorSummary ? (
                    <div
                      style={{
                        marginBottom: 8,
                        padding: "8px 12px",
                        background: "var(--cms-danger-soft)",
                        color: "var(--cms-danger)",
                        fontSize: 12.5,
                        borderRadius: 4,
                      }}
                    >
                      {job.errorSummary}
                    </div>
                  ) : null}
                  <div className="ai-mono-box">{job.log}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
