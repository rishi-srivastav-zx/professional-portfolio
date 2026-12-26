"use client";

import { useState } from "react";
import { ANALYTICS_TREND, TOKEN_USAGE_ROWS, TOP_QUESTIONS } from "@/lib/ai/mockData";
import "./ai-admin.css";

const LANGUAGES = [
  { label: "English", pct: 58 },
  { label: "Hinglish", pct: 29 },
  { label: "Hindi", pct: 13 },
];

export function AiAnalyticsView() {
  const [range, setRange] = useState<"7D" | "30D" | "90D" | "All">("30D");

  const maxVal = Math.max(...ANALYTICS_TREND.map((d) => d.conversations));
  const points = ANALYTICS_TREND.map((d, i) => {
    const x = 18 + (i / (ANALYTICS_TREND.length - 1)) * 564;
    const y = 112 - (d.conversations / maxVal) * 86;
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 08 / ANNUAL REPORT</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Analytics &amp; Feedback
          </h1>
        </div>
        <div className="cms-row" style={{ gap: 4 }}>
          {(["7D", "30D", "90D", "All"] as const).map((r) => (
            <button
              key={r}
              type="button"
              className={`ai-tab ${range === r ? "is-active" : ""}`}
              style={{ padding: "6px 10px" }}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Oversized Unboxed Editorial Numerals */}
      <div className="ai-report-numerals">
        <div>
          <div className="ai-report-big">148</div>
          <div className="ai-mono-meta" style={{ marginTop: 6 }}>
            Conversations // +18% ({range})
          </div>
        </div>
        <div>
          <div className="ai-report-big">
            <span className="ai-pen-underline">91%</span>
          </div>
          <div className="ai-mono-meta" style={{ marginTop: 6 }}>
            Helpful Rating // 62↑ · 6↓
          </div>
        </div>
        <div>
          <div className="ai-report-big">790ms</div>
          <div className="ai-mono-meta" style={{ marginTop: 6 }}>
            Avg Latency // Retrieval + Gen
          </div>
        </div>
      </div>

      {/* Minimal Cobalt Curve + Ruled Language Bars */}
      <div className="ai-cover-spread">
        <div className="cms-stack" style={{ gap: 12 }}>
          <span className="ai-mono-meta">CONVERSATIONS // {range} CURVE</span>
          <svg viewBox="0 0 600 135" style={{ width: "100%", height: "auto", overflow: "visible" }}>
            <line x1="0" y1="112" x2="600" y2="112" stroke="var(--cms-border)" strokeWidth="1" />
            <line x1="0" y1="68" x2="600" y2="68" stroke="var(--cms-border)" strokeDasharray="3 4" strokeWidth="1" />
            <line x1="0" y1="26" x2="600" y2="26" stroke="var(--cms-border)" strokeDasharray="3 4" strokeWidth="1" />
            <polyline
              className="ai-curve-path"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={points}
            />
            {ANALYTICS_TREND.map((d, i) => {
              const x = 18 + (i / (ANALYTICS_TREND.length - 1)) * 564;
              const y = 112 - (d.conversations / maxVal) * 86;
              return (
                <g key={d.day}>
                  <circle cx={x} cy={y} r="3" fill="#1d4ed8" />
                  <text
                    x={x}
                    y="130"
                    textAnchor="middle"
                    fill="var(--cms-text-muted)"
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                  >
                    {d.day.replace("Dec ", "")}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="cms-stack" style={{ gap: 16 }}>
          <span className="ai-mono-meta">LANGUAGE SHARE // AUTO</span>
          {LANGUAGES.map((l) => (
            <div key={l.label} className="ai-lang-row">
              <div className="cms-row" style={{ justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ fontWeight: 550 }}>{l.label}</span>
                <span className="ai-mono-meta">{l.pct}%</span>
              </div>
              <div className="ai-lang-track">
                <div className="ai-lang-fill" style={{ width: `${l.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Questions Ledger */}
      <div className="cms-stack" style={{ gap: 8 }}>
        <span className="ai-mono-meta">MOST ASKED QUESTIONS // INDEX</span>
        <div style={{ borderTop: "1px solid var(--cms-border)" }}>
          {TOP_QUESTIONS.map((q, idx) => (
            <div
              key={q.question}
              style={{
                display: "grid",
                gridTemplateColumns: "32px minmax(0, 1fr) 84px 56px",
                alignItems: "center",
                gap: 12,
                padding: "12px 4px",
                borderBottom: "1px solid var(--cms-border)",
              }}
            >
              <span className="ai-mono-meta">{String(idx + 1).padStart(2, "0")}</span>
              <span style={{ fontSize: 13.5, fontWeight: 550, color: "var(--cms-text)" }}>
                {q.question}
              </span>
              <span className="ai-mono-meta">{q.language}</span>
              <span style={{ fontSize: 13.5, fontWeight: 650, textAlign: "right", color: "var(--cms-info)" }}>
                {q.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Studio Invoice Token Statement */}
      <div className="cms-stack" style={{ gap: 8 }}>
        <span className="ai-mono-meta">TOKEN STATEMENT // EST. COST</span>
        <div style={{ borderTop: "1px solid var(--cms-border)" }}>
          {TOKEN_USAGE_ROWS.map((row) => (
            <div
              key={row.model}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 4px",
                borderBottom: "1px solid var(--cms-border)",
              }}
            >
              <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12.5, fontWeight: 600 }}>
                {row.model}
              </span>
              <span className="ai-mono-meta">
                IN {row.inputTokens} · OUT {row.outputTokens} · EMB {row.embeddingTokens}
              </span>
              <span style={{ fontSize: 14, fontWeight: 650 }}>{row.cost}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
