"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  fetchAdminAiAnalytics,
  getAiErrorMessage,
  type BackendAdminAnalytics,
} from "@/api/services/ai/ai.service";
import "./ai-admin.css";

export function AiAnalyticsView() {
  const [data, setData] = useState<BackendAdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminAiAnalytics();
      setData(res);
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load AI analytics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const totalFeedback = (data?.feedback.up ?? 0) + (data?.feedback.down ?? 0);
  const helpfulRate =
    totalFeedback > 0
      ? Math.round(((data?.feedback.up ?? 0) / totalFeedback) * 100)
      : null;

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 08 / ANALYTICS REPORT</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Analytics &amp; Feedback
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void loadAnalytics()}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {error ? (
        <div style={{ color: "var(--cms-danger)", fontSize: 13 }}>{error}</div>
      ) : loading || !data ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading real analytics from PostgreSQL…
        </div>
      ) : (
        <div className="cms-stack" style={{ gap: 24 }}>
          <div className="cms-grid cms-grid-4" style={{ gap: 16 }}>
            <div className="ai-paper-sheet">
              <div className="ai-mono-meta">TOTAL CONVERSATIONS</div>
              <div style={{ fontSize: 28, fontWeight: 650 }}>{data.conversations.total}</div>
            </div>
            <div className="ai-paper-sheet">
              <div className="ai-mono-meta">HELPFUL RATE</div>
              <div style={{ fontSize: 28, fontWeight: 650 }}>
                {helpfulRate !== null ? `${helpfulRate}%` : "—"}
              </div>
            </div>
            <div className="ai-paper-sheet">
              <div className="ai-mono-meta">AVG LATENCY</div>
              <div style={{ fontSize: 28, fontWeight: 650 }}>
                {data.usage.avgLatencyMs > 0 ? `${data.usage.avgLatencyMs}ms` : "—"}
              </div>
            </div>
            <div className="ai-paper-sheet">
              <div className="ai-mono-meta">EST. COST (USD)</div>
              <div style={{ fontSize: 28, fontWeight: 650 }}>
                ${data.usage.estimatedCostUsd.toFixed(4)}
              </div>
            </div>
          </div>

          <div className="cms-grid cms-grid-2" style={{ gap: 20 }}>
            <div className="ai-paper-sheet cms-stack" style={{ gap: 12 }}>
              <div className="ai-mono-meta">TOP QUESTIONS</div>
              {data.topQuestions.length === 0 ? (
                <div className="ai-mono-meta">No questions recorded yet.</div>
              ) : (
                data.topQuestions.map((q) => (
                  <div
                    key={q.question}
                    className="cms-row"
                    style={{
                      justifyContent: "space-between",
                      borderBottom: "1px solid var(--cms-border)",
                      paddingBottom: 6,
                    }}
                  >
                    <span style={{ fontSize: 13 }}>{q.question}</span>
                    <span className="cms-badge">{q.count}</span>
                  </div>
                ))
              )}
            </div>

            <div className="ai-paper-sheet cms-stack" style={{ gap: 12 }}>
              <div className="ai-mono-meta">TOKEN USAGE &amp; FEEDBACK</div>
              <div className="ai-mono-meta">
                PROMPT TOKENS: {data.usage.promptTokens} · COMPLETION TOKENS:{" "}
                {data.usage.completionTokens}
              </div>
              <div className="ai-mono-meta">
                THUMBS UP: {data.feedback.up} · THUMBS DOWN: {data.feedback.down}
              </div>
              <div className="ai-mono-meta">
                UNANSWERED: {data.conversations.unanswered}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
