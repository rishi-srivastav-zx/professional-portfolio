"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
  Square,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import {
  declineConversationLeadPhone,
  deleteConversation,
  fetchConversationHistory,
  getOrCreateVisitorSessionId,
  getSavedConversationId,
  saveConversationId,
  streamRagChat,
  submitConversationLeadPhone,
  submitMessageFeedback,
  type BackendCitation,
  type BackendLanguage,
} from "@/api/services/ai/ai.service";
import { parseApiError } from "@/api/utils/errorHandler";
import "./ai-assistant.css";

interface WidgetMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  language?: BackendLanguage;
  citations?: BackendCitation[];
  feedback?: "up" | "down";
  isError?: boolean;
  persisted?: boolean;
}

const SUGGESTED_QUESTIONS = [
  "What full-stack projects has Rishi built?",
  "What is Rishi's tech stack and experience?",
  "What services does Rishi offer?",
];

function AiBrandMark({ size = 20 }: { size?: number }) {
  return (
    <img
      src="/assets/images/rishi-ai-avatar.webp"
      alt="Rishi AI"
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="pai-brand-avatar"
      draggable={false}
    />
  );
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return <span key={idx}>{part}</span>;
  });
}

function SimpleMarkdown({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <>
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => l.trim().startsWith("- "));
        if (isList) {
          return (
            <ul key={bIdx}>
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInlineMarkdown(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return <p key={bIdx}>{renderInlineMarkdown(block)}</p>;
      })}
    </>
  );
}

export function PortfolioAiWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [showSecondaryPopup, setShowSecondaryPopup] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [waitingFirstToken, setWaitingFirstToken] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Optional inline phone-number lead capture state
  const [showPhonePrompt, setShowPhonePrompt] = useState(false);
  const [phoneSubmitted, setPhoneSubmitted] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneConsent, setPhoneConsent] = useState(false);
  const [phoneSubmitting, setPhoneSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sessionIdRef = useRef<string>("");

  const hidden =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login-page");

  useEffect(() => {
    sessionIdRef.current = getOrCreateVisitorSessionId();
  }, []);

  // Load saved conversation history when the widget opens for the first time
  useEffect(() => {
    if (!open || hidden || historyLoaded) return;
    setHistoryLoaded(true);

    const savedId = getSavedConversationId();
    if (!savedId) return;

    const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
    void fetchConversationHistory(savedId, sessionId)
      .then((conv) => {
        setConversationId(conv.id);
        setPhoneSubmitted(Boolean(conv.phoneSubmitted));
        setShowPhonePrompt(Boolean(conv.showPhonePrompt && !conv.phoneSubmitted));
        setMessages(
          conv.messages.map((m) => ({
            id: m.id,
            role: m.role === "USER" ? "user" : "assistant",
            content: m.content,
            createdAt: m.createdAt,
            language: m.language,
            citations: Array.isArray(m.citations) ? m.citations : undefined,
            feedback: m.feedback ?? undefined,
            persisted: true,
          })),
        );
      })
      .catch(() => {
        // Stale or invalid session conversation ID — clear cleanly
        saveConversationId(null);
        setConversationId(null);
      });
  }, [open, hidden, historyLoaded]);

  // Abort active SSE request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        abortRef.current?.abort();
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, waitingFirstToken]);

  useEffect(() => {
    if (hidden) return;
    try {
      if (window.sessionStorage.getItem("pai_welcome_dismissed_v3") === "1") {
        return;
      }
    } catch {
      // ignore storage restrictions
    }
    const timer = window.setTimeout(() => {
      setShowGreeting(true);
    }, 300);
    const secondaryTimer = window.setTimeout(() => {
      setShowSecondaryPopup(true);
    }, 650);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(secondaryTimer);
    };
  }, [hidden]);

  if (hidden) return null;

  const dismissGreeting = () => {
    setShowGreeting(false);
    setShowSecondaryPopup(false);
    try {
      window.sessionStorage.setItem("pai_welcome_dismissed_v3", "1");
    } catch {
      // ignore
    }
  };

  const dismissSecondaryPopup = () => {
    setShowSecondaryPopup(false);
  };

  const stopGeneration = () => {
    if (!abortRef.current) return;
    abortRef.current.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setWaitingFirstToken(false);
    setStreamingId(null);
  };

  const closePanel = () => {
    stopGeneration();
    setOpen(false);
    launcherRef.current?.focus();
  };

  const sendMessage = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || isStreaming) return;

    const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
    sessionIdRef.current = sessionId;

    const userMsgId = `u-${Date.now()}`;
    const assistantTempId = `a-${Date.now()}`;
    const userMsg: WidgetMessage = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    setWaitingFirstToken(true);
    setStreamingId(assistantTempId);

    const controller = new AbortController();
    abortRef.current = controller;

    let assistantInserted = false;
    let pendingSources: BackendCitation[] | undefined;

    const ensureAssistantBubble = (initialText = "") => {
      if (assistantInserted) return;
      assistantInserted = true;
      setWaitingFirstToken(false);
      setMessages((prev) => [
        ...prev,
        {
          id: assistantTempId,
          role: "assistant",
          content: initialText,
          createdAt: new Date().toISOString(),
          citations: pendingSources,
        },
      ]);
    };

    void streamRagChat({
      message: trimmed,
      sessionId,
      conversationId,
      signal: controller.signal,
      callbacks: {
        onMeta: (meta) => {
          if (meta.conversationId) {
            setConversationId(meta.conversationId);
            saveConversationId(meta.conversationId);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === userMsgId
                ? {
                    ...m,
                    id: meta.userMessageId || m.id,
                    language: meta.language,
                    persisted: true,
                  }
                : m,
            ),
          );
        },
        onSources: (sources) => {
          pendingSources = sources;
          if (assistantInserted) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantTempId ? { ...m, citations: sources } : m,
              ),
            );
          }
        },
        onDelta: (delta) => {
          if (!assistantInserted) {
            ensureAssistantBubble(delta);
            return;
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantTempId
                ? { ...m, content: `${m.content}${delta}` }
                : m,
            ),
          );
        },
        onDone: (summary) => {
          if (summary.conversationId) {
            setConversationId(summary.conversationId);
            saveConversationId(summary.conversationId);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantTempId
                ? {
                    ...m,
                    id: summary.messageId || m.id,
                    language: summary.language,
                    citations: pendingSources,
                    persisted: true,
                  }
                : m,
            ),
          );
          setIsStreaming(false);
          setWaitingFirstToken(false);
          setStreamingId(null);
          abortRef.current = null;
          if (summary.showPhonePrompt && !phoneSubmitted) {
            setShowPhonePrompt(true);
          }
        },
        onError: (err) => {
          if (err.status === 404) {
            saveConversationId(null);
            setConversationId(null);
          }
          setWaitingFirstToken(false);
          setIsStreaming(false);
          setStreamingId(null);
          abortRef.current = null;
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === assistantTempId);
            if (exists) {
              return prev.map((m) =>
                m.id === assistantTempId
                  ? { ...m, isError: true, content: m.content || err.message }
                  : m,
              );
            }
            return [
              ...prev,
              {
                id: assistantTempId,
                role: "assistant",
                content: err.message,
                createdAt: new Date().toISOString(),
                isError: true,
              },
            ];
          });
        },
      },
    }).finally(() => {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsStreaming(false);
        setWaitingFirstToken(false);
        setStreamingId(null);
      }
    });
  };

  const resetChat = () => {
    stopGeneration();
    const existingId = conversationId;
    const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
    setConversationId(null);
    saveConversationId(null);
    setMessages([]);
    setShowPhonePrompt(false);
    setPhoneSubmitted(false);
    setPhoneInput("");
    setPhoneConsent(false);
    setPhoneError(null);
    if (existingId) {
      void deleteConversation(existingId, sessionId).catch(() => undefined);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversationId || phoneSubmitting) return;

    const digits = phoneInput.replace(/[\s\-()]/g, "");
    if (!/^\d{10}$/.test(digits)) {
      setPhoneError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!phoneConsent) {
      setPhoneError("Please check the consent box so Rishi knows it's okay to contact you.");
      return;
    }

    setPhoneError(null);
    setPhoneSubmitting(true);
    try {
      const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
      await submitConversationLeadPhone({
        conversationId,
        sessionId,
        countryCode,
        phone: digits,
        consent: true,
      });
      setPhoneSubmitted(true);
      setShowPhonePrompt(false);
    } catch (err) {
      const parsed = parseApiError(err);
      setPhoneError(parsed.message || "Could not save your number right now. Please try again.");
    } finally {
      setPhoneSubmitting(false);
    }
  };

  const handlePhoneDecline = () => {
    setShowPhonePrompt(false);
    setPhoneError(null);
    if (conversationId) {
      const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
      void declineConversationLeadPhone({ conversationId, sessionId }).catch(() => undefined);
    }
  };

  const copyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1600,
      );
    } catch {
      // Clipboard unavailable
    }
  };

  const handleFeedback = (msg: WidgetMessage, value: "up" | "down") => {
    const previous = msg.feedback;
    const next = previous === value ? value : value;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, feedback: next } : m)),
    );

    if (!msg.persisted) return;
    const sessionId = sessionIdRef.current || getOrCreateVisitorSessionId();
    void submitMessageFeedback({
      messageId: msg.id,
      sessionId,
      feedback: value,
    }).catch(() => {
      // Revert optimistically if backend rejects
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, feedback: previous } : m)),
      );
    });
  };

  return (
    <div className="pai-root">
      {open ? (
        <>
          <div
            className="pai-backdrop"
            aria-hidden="true"
            onClick={closePanel}
          />
          <section
            className="pai-panel"
            role="dialog"
            aria-label="Ask Rishi's AI Assistant"
          >
            <div className="pai-drag-handle" aria-hidden="true" />
            <header className="pai-header">
              <div className="pai-header-left">
                <div className="pai-header-badge" aria-hidden="true">
                  <AiBrandMark size={34} />
                </div>
                <div>
                  <div className="pai-header-title">Ask Rishi&apos;s AI</div>
                  <div className="pai-header-sub">
                    Portfolio Assistant
                  </div>
                </div>
              </div>
              <div className="pai-header-actions">
                {messages.length > 0 ? (
                  <button
                    type="button"
                    className="pai-icon-btn"
                    onClick={resetChat}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw size={15} />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="pai-icon-btn"
                  onClick={closePanel}
                  title="Close assistant"
                  aria-label="Close assistant"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            <div className="pai-messages" aria-live="polite">
              <div className="pai-welcome">
                Hi! I&apos;m Rishi&apos;s portfolio AI. Ask me anything about his
                projects, skills, experience, or contact details.
              </div>

              {messages.length === 0 ? (
                <div className="pai-suggestions">
                  <span className="pai-suggestions-label">Suggested</span>
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="pai-suggestion-btn"
                      onClick={() => sendMessage(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              ) : null}

              {messages.map((msg) => (
                <div key={msg.id} className={`pai-msg is-${msg.role}`}>
                  {msg.role === "user" ? (
                    <div className="pai-user-bubble">{msg.content}</div>
                  ) : msg.isError ? (
                    <div className="pai-error-box" role="alert">
                      <span>{msg.content}</span>
                    </div>
                  ) : (
                    <>
                      <div className="pai-assistant-prose">
                        <SimpleMarkdown text={msg.content} />
                        {streamingId === msg.id ? (
                          <span className="pai-caret" aria-hidden="true" />
                        ) : null}
                      </div>

                      {streamingId !== msg.id &&
                      msg.citations &&
                      msg.citations.length > 0 ? (
                        <div className="pai-citations">
                          {msg.citations.map((c) => {
                            const label = c.pageNumber
                              ? `${c.title} · p.${c.pageNumber}`
                              : c.title;
                            return c.href ? (
                              <a
                                key={`${msg.id}-${c.index}`}
                                href={c.href}
                                className="pai-citation-chip"
                                onClick={() => {
                                  if (window.innerWidth <= 767) closePanel();
                                }}
                              >
                                <span>{c.index}</span>
                                <span>{label}</span>
                                <ArrowUpRight size={11} />
                              </a>
                            ) : (
                              <span
                                key={`${msg.id}-${c.index}`}
                                className="pai-citation-chip"
                              >
                                <span>{c.index}</span>
                                <span>{label}</span>
                              </span>
                            );
                          })}
                        </div>
                      ) : null}

                      {streamingId !== msg.id && msg.content ? (
                        <div className="pai-msg-actions">
                          <button
                            type="button"
                            className="pai-mini-btn"
                            onClick={() => copyMessage(msg.id, msg.content)}
                            aria-label="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check size={12} /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> Copy
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className={`pai-mini-btn ${
                              msg.feedback === "up" ? "is-active" : ""
                            }`}
                            onClick={() => handleFeedback(msg, "up")}
                            aria-label="Helpful"
                          >
                            <ThumbsUp size={12} />
                          </button>
                          <button
                            type="button"
                            className={`pai-mini-btn ${
                              msg.feedback === "down" ? "is-active" : ""
                            }`}
                            onClick={() => handleFeedback(msg, "down")}
                            aria-label="Not helpful"
                          >
                            <ThumbsDown size={12} />
                          </button>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              ))}

              {waitingFirstToken ? (
                <div className="pai-msg is-assistant">
                  <div className="pai-typing" aria-label="Thinking">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ) : null}

              {showPhonePrompt && !phoneSubmitted ? (
                <form className="pai-phone-card" onSubmit={handlePhoneSubmit}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                    <div>
                      I&apos;ve really enjoyed chatting with you! 😉 If you&apos;d like Rishi to
                      connect with you personally, would you mind sharing your phone number? Totally
                      optional — we can keep chatting either way!
                    </div>
                    <button
                      type="button"
                      onClick={handlePhoneDecline}
                      disabled={phoneSubmitting}
                      aria-label="Dismiss phone prompt"
                      style={{
                        background: "transparent",
                        border: 0,
                        padding: 2,
                        cursor: "pointer",
                        color: "var(--pai-ink-muted)",
                        flexShrink: 0,
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="pai-phone-row">
                    <select
                      className="pai-phone-code"
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+61">+61</option>
                      <option value="+971">+971</option>
                      <option value="+65">+65</option>
                    </select>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      className="pai-phone-input"
                      placeholder="10-digit phone number"
                      aria-label="Phone number"
                      value={phoneInput}
                      disabled={phoneSubmitting}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setPhoneInput(digitsOnly);
                        if (phoneError) setPhoneError(null);
                      }}
                    />
                  </div>
                  <label className="pai-phone-consent">
                    <input
                      type="checkbox"
                      checked={phoneConsent}
                      onChange={(e) => {
                        setPhoneConsent(e.target.checked);
                        if (phoneError) setPhoneError(null);
                      }}
                    />
                    <span>
                      I agree that Rishi may contact me regarding my inquiry. Kept private and never
                      shared publicly.
                    </span>
                  </label>
                  {phoneError ? <div className="pai-phone-error">{phoneError}</div> : null}
                  {phoneSubmitting ? (
                    <div style={{ fontSize: 11, color: "var(--pai-ink-muted)" }}>Saving…</div>
                  ) : (
                    <div style={{ fontSize: 11, color: "var(--pai-ink-muted)" }}>
                      Press Enter to submit.
                    </div>
                  )}
                </form>
              ) : null}

              {phoneSubmitted ? (
                <div className="pai-phone-success">
                  Lovely! 😊 Thanks for sharing. Rishi can now get in touch with you.
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            <form
              className="pai-composer"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
            >
              <textarea
                ref={inputRef}
                className="pai-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder="Ask anything about Rishi…"
                aria-label="Ask a question"
              />
              {isStreaming ? (
                <button
                  type="button"
                  className="pai-send-btn"
                  onClick={stopGeneration}
                  aria-label="Stop generating"
                  title="Stop generating"
                >
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="pai-send-btn"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <ArrowUp size={17} />
                </button>
              )}
            </form>
          </section>
        </>
      ) : null}

      {!open && (showGreeting || showSecondaryPopup) ? (
        <div className="pai-greetings-stack" role="status">
          {showSecondaryPopup ? (
            <div className="pai-greeting pai-greeting-secondary">
              <button
                type="button"
                className="pai-greeting-text"
                onClick={() => {
                  dismissGreeting();
                  setOpen(true);
                  sendMessage("I want to build a website.");
                }}
              >
                Want to build your website?
              </button>
              <button
                type="button"
                className="pai-greeting-close"
                onClick={dismissSecondaryPopup}
                aria-label="Dismiss website popup"
              >
                <X size={13} />
              </button>
            </div>
          ) : null}

          {showGreeting ? (
            <div className="pai-greeting pai-greeting-primary">
              <button
                type="button"
                className="pai-greeting-text"
                onClick={() => {
                  dismissGreeting();
                  setOpen(true);
                  window.setTimeout(() => inputRef.current?.focus(), 60);
                }}
              >
                Hey! 👋 Ask me about anything.
              </button>
              <button
                type="button"
                className="pai-greeting-close"
                onClick={dismissGreeting}
                aria-label="Dismiss greeting"
              >
                <X size={13} />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="pai-launcher-wrap">
        <button
          ref={launcherRef}
          type="button"
          className={`pai-launcher${open ? " is-open" : ""}`}
          onClick={() => {
            setOpen((prev) => {
              const next = !prev;
              if (next) {
                window.setTimeout(() => inputRef.current?.focus(), 60);
              } else {
                stopGeneration();
              }
              return next;
            });
          }}
          aria-label={open ? "Close AI assistant" : "Open AI assistant"}
          aria-expanded={open}
        >
          {open ? <X size={19} /> : <AiBrandMark size={54} />}
        </button>
        {!open ? <span className="pai-status-green" aria-hidden="true" /> : null}
      </div>
    </div>
  );
}
