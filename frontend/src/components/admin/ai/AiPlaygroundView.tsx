"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw, Send } from "lucide-react";
import { INITIAL_AI_CONFIG, generateMockRagResponse } from "@/lib/ai/mockData";
import type { ChatMessage } from "@/types/ai";
import "./ai-admin.css";

const SAMPLE_PROMPTS = [
  "What full-stack projects has Rishi built?",
  "ऋषि का अनुभव क्या है?",
  "Rishi ka tech stack aur Node.js projects batao",
];

export function AiPlaygroundView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"chunks" | "prompt" | "meta">("chunks");
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeAssistantMsg =
    messages.find((m) => m.id === selectedMsgId && m.role === "assistant") ??
    [...messages].reverse().find((m) => m.role === "assistant") ??
    null;

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: trimmed, createdAt: new Date().toISOString() },
    ]);
    setInput("");
    setLoading(true);
    window.setTimeout(() => {
      const res = generateMockRagResponse(trimmed);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.text,
        createdAt: new Date().toISOString(),
        language: res.language,
        citations: res.citations,
        retrievedChunks: res.retrievedChunks,
        latencyMs: res.latencyMs,
        tokens: res.tokens,
        estimatedCost: res.estimatedCost,
      };
      setMessages((prev) => [...prev, botMsg]);
      setSelectedMsgId(botMsg.id);
      setLoading(false);
    }, 520);
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 06 / SCREENING ROOM · {INITIAL_AI_CONFIG.llmModel.toUpperCase()}
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            AI Playground
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => {
            setMessages([]);
            setSelectedMsgId(null);
          }}
        >
          <RotateCcw size={13} /> Clear
        </button>
      </div>

      {/* Split Screening Room */}
      <div className="ai-playground-grid">
        <div className="ai-manuscript">
          <div className="cms-row" style={{ justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--cms-border)" }}>
            <span className="ai-mono-meta">TRANSCRIPT // MOCK RAG</span>
            {activeAssistantMsg?.language ? (
              <span className="ai-mono-meta" style={{ color: "var(--cms-info)" }}>
                // DETECTED: {activeAssistantMsg.language.toUpperCase()}
              </span>
            ) : null}
          </div>

          <div className="ai-chat-messages">
            {messages.length === 0 ? (
              <div style={{ margin: "auto 0", borderTop: "1px solid var(--cms-border)" }}>
                {SAMPLE_PROMPTS.map((prompt, i) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-index-link"
                    style={{ width: "100%" }}
                    onClick={() => send(prompt)}
                  >
                    <span className="ai-index-link-left">
                      <span className="ai-index-num">{String(i + 1).padStart(2, "0")}</span>
                      <span style={{ fontSize: 13.5 }}>{prompt}</span>
                    </span>
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`ai-msg is-${m.role}`}
                  onClick={() => m.role === "assistant" && setSelectedMsgId(m.id)}
                  style={{ cursor: m.role === "assistant" ? "pointer" : "default" }}
                >
                  <div className="ai-msg-bubble">{m.content}</div>
                  {m.role === "assistant" ? (
                    <span className="ai-mono-meta" style={{ fontSize: 10, paddingLeft: 14 }}>
                      {m.language} · {m.latencyMs}MS · {m.tokens} TOK
                    </span>
                  ) : null}
                </div>
              ))
            )}
            {loading ? (
              <div className="ai-msg is-assistant">
                <div className="ai-mono-meta" style={{ paddingLeft: 14, color: "var(--cms-info)" }}>
                  // RETRIEVING CHUNKS...
                </div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              paddingTop: 12,
              borderTop: "1px solid var(--cms-border)",
            }}
          >
            <input
              className="ai-underline-input"
              style={{ flex: 1 }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, Hindi, or Hinglish..."
            />
            <button type="submit" className="cms-btn cms-btn-primary cms-btn-sm" disabled={!input.trim() || loading}>
              <Send size={13} /> Send
            </button>
          </form>
        </div>

        {/* Right Evidence Margin */}
        <div className="cms-stack" style={{ gap: 14 }}>
          <div className="ai-tabs">
            {(
              [
                ["chunks", `EVIDENCE (${activeAssistantMsg?.retrievedChunks?.length ?? 0})`],
                ["prompt", "PROMPT"],
                ["meta", "META"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`ai-tab ${inspectorTab === id ? "is-active" : ""}`}
                onClick={() => setInspectorTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {!activeAssistantMsg ? (
            <p className="ai-mono-meta" style={{ lineHeight: 1.6 }}>
              Send a query to inspect retrieved excerpts, similarity bars, and latency.
            </p>
          ) : null}

          {activeAssistantMsg && inspectorTab === "chunks" ? (
            <div>
              {(activeAssistantMsg.retrievedChunks ?? []).map((chunk) => (
                <div key={chunk.id} className="ai-chunk-item">
                  <div className="cms-row" style={{ justifyContent: "space-between" }}>
                    <span className="ai-mono-meta" style={{ fontSize: 10 }}>{chunk.category}</span>
                    <span className="ai-mono-meta" style={{ color: "var(--cms-info)", fontWeight: 700 }}>
                      {chunk.score.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--cms-text)" }}>
                    {chunk.sourceTitle}
                  </div>
                  <div className="ai-score-bar">
                    <div className="ai-score-fill" style={{ width: `${Math.round(chunk.score * 100)}%` }} />
                  </div>
                  <p style={{ fontSize: 12.5 }}>{chunk.snippet}</p>
                </div>
              ))}
            </div>
          ) : null}

          {activeAssistantMsg && inspectorTab === "prompt" ? (
            <div className="ai-mono-box">
              {`SYSTEM:\n${INITIAL_AI_CONFIG.systemInstructions}\n\nLANG: ${activeAssistantMsg.language}\nCHUNKS: ${activeAssistantMsg.retrievedChunks?.length ?? 0}`}
            </div>
          ) : null}

          {activeAssistantMsg && inspectorTab === "meta" ? (
            <div className="cms-stack" style={{ gap: 8 }}>
              <div className="ai-mono-meta">MODEL // {INITIAL_AI_CONFIG.llmModel}</div>
              <div className="ai-mono-meta">LANG // {activeAssistantMsg.language}</div>
              <div className="ai-mono-meta">LATENCY // {activeAssistantMsg.latencyMs} MS</div>
              <div className="ai-mono-meta">TOKENS // {activeAssistantMsg.tokens}</div>
              <div className="ai-mono-meta">COST // ${activeAssistantMsg.estimatedCost?.toFixed(4)}</div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
