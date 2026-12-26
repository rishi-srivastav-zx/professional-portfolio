"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";

function AiBrandMark({ size = 20 }: { size?: number }) {
  return (
    <img
      src="/assets/images/rishi-ai-avatar.png"
      alt="Rishi AI"
      width={size}
      height={size}
      className="pai-brand-avatar"
      draggable={false}
    />
  );
}
import { generateMockRagResponse } from "@/lib/ai/mockData";
import type { ChatMessage } from "@/types/ai";
import "./ai-assistant.css";

const SUGGESTED_QUESTIONS = [
  "What full-stack projects has Rishi built?",
  "What is Rishi's tech stack and experience?",
  "Rishi ke projects Hinglish mein batao",
];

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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const streamTimerRef = useRef<number | null>(null);

  const hidden =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login-page");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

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

  const sendMessage = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || typing || streamingId) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    window.setTimeout(() => {
      const res = generateMockRagResponse(trimmed);
      const botId = `a-${Date.now()}`;
      setTyping(false);

      const words = res.text.split(" ");
      let cursor = 0;
      setStreamingId(botId);
      setMessages((prev) => [
        ...prev,
        {
          id: botId,
          role: "assistant",
          content: "",
          createdAt: new Date().toISOString(),
          language: res.language,
          citations: res.citations,
        },
      ]);

      streamTimerRef.current = window.setInterval(() => {
        cursor += 2;
        const slice = words.slice(0, cursor).join(" ");
        const done = cursor >= words.length;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, content: done ? res.text : slice } : m))
        );
        if (done) {
          if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
          setStreamingId(null);
        }
      }, 28);
    }, 520);
  };

  const resetChat = () => {
    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    setStreamingId(null);
    setTyping(false);
    setMessages([]);
  };

  const copyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const setFeedback = (id: string, value: "up" | "down") => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, feedback: m.feedback === value ? undefined : value } : m
      )
    );
  };

  return (
    <div className="pai-root">
      {open ? (
        <>
          <div
            className="pai-backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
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
                    English · हिंदी · Hinglish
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
                  onClick={() => {
                    setOpen(false);
                    launcherRef.current?.focus();
                  }}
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
                projects, skills, experience, or contact details in{" "}
                <strong>English, Hindi, or Hinglish</strong>.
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
                          {msg.citations.map((c) => (
                            <a
                              key={c.index}
                              href={c.href}
                              className="pai-citation-chip"
                              onClick={() => {
                                if (window.innerWidth <= 767) setOpen(false);
                              }}
                            >
                              <span>{c.index}</span>
                              <span>{c.title}</span>
                              <ArrowUpRight size={11} />
                            </a>
                          ))}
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
                            onClick={() => setFeedback(msg.id, "up")}
                            aria-label="Helpful"
                          >
                            <ThumbsUp size={12} />
                          </button>
                          <button
                            type="button"
                            className={`pai-mini-btn ${
                              msg.feedback === "down" ? "is-active" : ""
                            }`}
                            onClick={() => setFeedback(msg.id, "down")}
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

              {typing ? (
                <div className="pai-msg is-assistant">
                  <div className="pai-typing" aria-label="Thinking">
                    <span />
                    <span />
                    <span />
                  </div>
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
                placeholder="Ask in English, Hindi, or Hinglish…"
                aria-label="Ask a question"
              />
              <button
                type="submit"
                className="pai-send-btn"
                disabled={!input.trim() || typing || Boolean(streamingId)}
                aria-label="Send message"
              >
                <ArrowUp size={17} />
              </button>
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
              if (next) window.setTimeout(() => inputRef.current?.focus(), 60);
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
