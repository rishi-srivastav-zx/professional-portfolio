"use client";

import { useCallback, useEffect, useState } from "react";
import { MessagesSquare, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-react";
import {
  fetchAdminConversations,
  getAiErrorMessage,
  type BackendAdminConversation,
} from "@/api/services/ai/ai.service";
import { EmptyState, formatRelativeTime } from "../AdminPrimitives";
import "./ai-admin.css";

export function ConversationsManager() {
  const [threads, setThreads] = useState<BackendAdminConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "ANSWERED" | "UNANSWERED">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadThreads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminConversations({
        page: 1,
        limit: 50,
        ...(filter !== "ALL" ? { status: filter } : {}),
      });
      setThreads(res.data);
      setSelectedId((prev) =>
        prev && res.data.some((t) => t.id === prev) ? prev : (res.data[0]?.id ?? null),
      );
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load conversations."));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const selected = threads.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="ai-chapter">
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">
            CH. 07 / TRANSCRIPT LOG · [ {String(threads.length).padStart(2, "0")} ]
          </span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            Conversations
          </h1>
        </div>
        <button
          type="button"
          className="cms-btn cms-btn-secondary cms-btn-sm"
          onClick={() => void loadThreads()}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="cms-row" style={{ gap: 8 }}>
        {(["ALL", "ANSWERED", "UNANSWERED"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`cms-btn cms-btn-sm ${filter === tab ? "cms-btn-primary" : "cms-btn-secondary"}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {error ? (
        <div style={{ color: "var(--cms-danger)", fontSize: 13 }}>{error}</div>
      ) : loading ? (
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          Loading conversations…
        </div>
      ) : threads.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare size={20} />}
          title="No conversations yet"
          description="Real visitor chats from your portfolio AI widget will appear here automatically."
        />
      ) : (
        <div className="cms-grid cms-grid-2" style={{ gap: 20, alignItems: "start" }}>
          <div
            className="cms-stack"
            style={{
              gap: 8,
              maxHeight: "calc(100vh - 260px)",
              overflowY: "auto",
              paddingRight: 4,
            }}
          >
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                style={{
                  textAlign: "left",
                  padding: 12,
                  borderRadius: 10,
                  border: `1px solid ${t.id === selectedId ? "var(--cms-info)" : "var(--cms-border)"}`,
                  background: t.id === selectedId ? "var(--cms-surface-subtle)" : "var(--cms-surface)",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <div className="cms-row" style={{ justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 13, color: "var(--cms-text)" }}>
                    {t.visitorName || "Anonymous Visitor"}
                  </span>
                  <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                    {formatRelativeTime(t.updatedAt)}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--cms-text-muted)", marginTop: 4 }}>
                  {t.firstQuestion}
                </div>
                <div className="cms-row" style={{ gap: 6, marginTop: 6 }}>
                  <span className="cms-badge">{t.status}</span>
                  <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                    {t.messageCount} msgs
                  </span>
                  {t.feedback === "up" ? <ThumbsUp size={11} /> : null}
                  {t.feedback === "down" ? <ThumbsDown size={11} /> : null}
                </div>
              </button>
            ))}
          </div>

          <div
            style={{
              borderRadius: 12,
              border: "1px solid var(--cms-border)",
              background: "var(--cms-surface)",
              maxHeight: "calc(100vh - 260px)",
              minHeight: 360,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {!selected ? (
              <div className="ai-mono-meta" style={{ padding: 16 }}>
                Select a conversation to inspect messages.
              </div>
            ) : (
              <>
                <div
                  className="ai-mono-meta"
                  style={{
                    padding: "14px 16px",
                    borderBottom: "1px solid var(--cms-border)",
                    flexShrink: 0,
                  }}
                >
                  THREAD // {selected.visitorName || "ANONYMOUS"} · {selected.language}
                </div>
                <div
                  className="cms-stack"
                  style={{
                    gap: 12,
                    padding: 16,
                    overflowY: "auto",
                    flex: 1,
                    minHeight: 0,
                  }}
                >
                  {selected.messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: m.role === "USER" ? "var(--cms-surface-subtle)" : "transparent",
                        border: "1px solid var(--cms-border)",
                      }}
                    >
                      <div className="ai-mono-meta" style={{ fontSize: 10, marginBottom: 4 }}>
                        {m.role} · {formatRelativeTime(m.createdAt)}
                        {m.latencyMs ? ` · ${m.latencyMs}ms` : ""}
                      </div>
                      <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{m.content}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
