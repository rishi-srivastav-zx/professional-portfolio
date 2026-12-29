"use client";

import { useRef, useState } from "react";
import { RotateCcw, Send } from "lucide-react";
import {
  streamRagChat,
  type BackendCitation,
} from "@/api/services/ai/ai.service";
import "./ai-admin.css";

interface PlaygroundMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: BackendCitation[];
  isError?: boolean;
}

export function AiPlaygroundView() {
  const [messages, setMessages] = useState<PlaygroundMsg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const sessionRef = useRef(`admin-playground-${Date.now()}`);
  const abortRef = useRef<AbortController | null>(null);

  const sendPrompt = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || streaming) return;

    const botId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: trimmed },
      { id: botId, role: "assistant", content: "" },
    ]);
    setInput("");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    void streamRagChat({
      message: trimmed,
      sessionId: sessionRef.current,
      conversationId,
      signal: controller.signal,
      callbacks: {
        onMeta: (m) => setConversationId(m.conversationId),
        onSources: (sources) =>
          setMessages((prev) =>
            prev.map((msg) => (msg.id === botId ? { ...msg, citations: sources } : msg)),
          ),
        onDelta: (text) =>
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === botId ? { ...msg, content: `${msg.content}${text}` } : msg,
            ),
          ),
        onDone: () => {
          setStreaming(false);
          abortRef.current = null;
        },
        onError: (err) => {
          setStreaming(false);
          abortRef.current = null;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === botId
                ? { ...msg, content: err.message, isError: true }
                : msg,
            ),
          );
        },
      },
    });
  };

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 06 / LIVE PLAYGROUND</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            AI Playground
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => {
            abortRef.current?.abort();
            setStreaming(false);
            setMessages([]);
            setConversationId(null);
            sessionRef.current = `admin-playground-${Date.now()}`;
          }}
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className="ai-paper-sheet cms-stack" style={{ gap: 14, minHeight: 360 }}>
        {messages.length === 0 ? (
          <div className="ai-mono-meta">
            Test your live Gemini + pgvector RAG pipeline right here.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              style={{
                padding: 12,
                borderRadius: 10,
                border: "1px solid var(--cms-border)",
                background: m.role === "user" ? "var(--cms-surface-subtle)" : "transparent",
                color: m.isError ? "var(--cms-danger)" : "var(--cms-text)",
              }}
            >
              <div className="ai-mono-meta" style={{ fontSize: 10, marginBottom: 4 }}>
                {m.role.toUpperCase()}
              </div>
              <div style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{m.content}</div>
              {m.citations && m.citations.length > 0 ? (
                <div className="cms-row" style={{ gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                  {m.citations.map((c) => (
                    <span key={c.index} className="cms-badge">
                      [{c.index}] {c.title}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <form
        className="cms-row"
        style={{ gap: 8 }}
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
      >
        <input
          className="ai-ruled-input"
          style={{ flex: 1 }}
          placeholder="Ask a live RAG test question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="cms-btn cms-btn-primary cms-btn-sm"
          disabled={streaming || !input.trim()}
        >
          <Send size={13} /> {streaming ? "Streaming…" : "Send"}
        </button>
      </form>
    </div>
  );
}
