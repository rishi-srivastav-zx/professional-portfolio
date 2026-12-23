"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Heading2,
  List,
  Plus,
  Quote,
  Text,
  Trash2,
} from "lucide-react";
import type { BlogContentBlock } from "@/types";
import JoditEditorWrapper from "@/components/shared/JoditEditorWrapper";
import { BLOCK_TYPE_META, cloneBlogBlock, createEmptyBlock, slugifyBlog } from "./blogUtils";

interface BlogBlockEditorProps {
  blocks: BlogContentBlock[];
  onChange: (blocks: BlogContentBlock[]) => void;
}

const BLOCK_ORDER: BlogContentBlock["type"][] = [
  "heading",
  "paragraph",
  "code",
  "callout",
  "quote",
  "list",
];

function BlockIcon({ type, size = 14 }: { type: BlogContentBlock["type"]; size?: number }) {
  switch (type) {
    case "heading":
      return <Heading2 size={size} />;
    case "paragraph":
      return <Text size={size} />;
    case "code":
      return <Code2 size={size} />;
    case "callout":
      return <AlertCircle size={size} />;
    case "quote":
      return <Quote size={size} />;
    case "list":
      return <List size={size} />;
  }
}

export function BlogBlockEditor({ blocks, onChange }: BlogBlockEditorProps) {
  const [previewIndices, setPreviewIndices] = useState<Record<number, boolean>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const updateBlock = (index: number, next: BlogContentBlock) => {
    onChange(blocks.map((block, i) => (i === index ? next : block)));
  };

  const addBlock = (type: BlogContentBlock["type"]) => {
    onChange([...blocks, createEmptyBlock(type)]);
  };

  const removeBlock = (index: number) => {
    onChange(blocks.filter((_, i) => i !== index));
    setPreviewIndices({});
  };

  const duplicateBlock = (index: number) => {
    const source = blocks[index];
    if (!source) return;
    const next = [...blocks];
    next.splice(index + 1, 0, cloneBlogBlock(source));
    onChange(next);
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    setPreviewIndices({});
  };

  const togglePreview = (index: number) => {
    setPreviewIndices((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const copyCode = (code: string, idx: number) => {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopiedIdx(idx);
    window.setTimeout(() => {
      setCopiedIdx((prev) => (prev === idx ? null : prev));
    }, 1500);
  };

  return (
    <div className="cms-stack" style={{ gap: 14 }}>
      {blocks.length === 0 ? (
        <div
          style={{
            padding: "28px 18px",
            borderRadius: "var(--cms-radius-md)",
            border: "1px dashed var(--cms-border-strong)",
            background: "var(--cms-surface-subtle)",
            textAlign: "center",
            color: "var(--cms-text-muted)",
            fontSize: 13,
          }}
        >
          No content blocks yet. Use the buttons below to add your first block.
        </div>
      ) : (
        <div className="cms-stack" style={{ gap: 12 }}>
          {blocks.map((block, index) => {
            const isPreview = Boolean(previewIndices[index]);
            const meta = BLOCK_TYPE_META[block.type];

            return (
              <div key={`${block.type}-${index}`} className="cms-blog-block">
                <div className="cms-blog-block-head">
                  <div className="cms-row" style={{ gap: 8 }}>
                    <span className="cms-blog-block-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="cms-badge cms-badge-info" style={{ gap: 5 }}>
                      <BlockIcon type={block.type} size={12} />
                      {meta.label}
                    </span>
                    {block.type === "heading" ? (
                      <span className="cms-badge cms-badge-neutral">H{block.level}</span>
                    ) : null}
                    {block.type === "callout" ? (
                      <span className="cms-badge cms-badge-neutral">
                        {block.tone === "accent" ? "Accent" : "Neutral"}
                      </span>
                    ) : null}
                    {block.type === "list" ? (
                      <span className="cms-badge cms-badge-neutral">
                        {block.ordered ? "Ordered" : "Unordered"}
                      </span>
                    ) : null}
                  </div>

                  <div className="cms-row" style={{ gap: 4 }}>
                    <button
                      type="button"
                      className={`cms-btn cms-btn-ghost cms-btn-sm ${isPreview ? "is-active-tint" : ""}`}
                      onClick={() => togglePreview(index)}
                      title={isPreview ? "Edit block" : "Preview block"}
                    >
                      {isPreview ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{isPreview ? "Edit" : "Preview"}</span>
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => moveBlock(index, "up")}
                      disabled={index === 0}
                      title="Move up"
                      aria-label={`Move ${meta.label} block up`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => moveBlock(index, "down")}
                      disabled={index === blocks.length - 1}
                      title="Move down"
                      aria-label={`Move ${meta.label} block down`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => duplicateBlock(index)}
                      title="Duplicate block"
                      aria-label={`Duplicate ${meta.label} block`}
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                      onClick={() => removeBlock(index)}
                      title="Delete block"
                      aria-label={`Delete ${meta.label} block`}
                      style={{ color: "var(--cms-danger)" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="cms-blog-block-body">
                  {isPreview ? (
                    <BlockInlinePreview
                      block={block}
                      copied={copiedIdx === index}
                      onCopyCode={() => block.type === "code" && copyCode(block.code, index)}
                    />
                  ) : (
                    <>
                      {block.type === "heading" ? (
                        <div className="cms-stack" style={{ gap: 10 }}>
                          <div className="cms-grid cms-grid-3" style={{ gap: 10 }}>
                            <div className="cms-field" style={{ margin: 0 }}>
                              <label className="cms-label">Level</label>
                              <select
                                className="cms-select"
                                value={block.level}
                                onChange={(e) =>
                                  updateBlock(index, {
                                    ...block,
                                    level: Number(e.target.value) === 3 ? 3 : 2,
                                  })
                                }
                              >
                                <option value={2}>H2 (Main section)</option>
                                <option value={3}>H3 (Subsection)</option>
                              </select>
                            </div>
                            <div className="cms-field" style={{ margin: 0, gridColumn: "span 2" }}>
                              <label className="cms-label">
                                Heading ID
                                <button
                                  type="button"
                                  className="cms-btn cms-btn-ghost cms-btn-sm"
                                  style={{ padding: "1px 6px", fontSize: 11, marginLeft: 8 }}
                                  onClick={() =>
                                    updateBlock(index, {
                                      ...block,
                                      id: slugifyBlog(block.text) || `section-${index + 1}`,
                                    })
                                  }
                                >
                                  Auto from text
                                </button>
                              </label>
                              <input
                                className="cms-input"
                                value={block.id}
                                onChange={(e) =>
                                  updateBlock(index, { ...block, id: slugifyBlog(e.target.value) })
                                }
                                placeholder="e.g. start-with-server-first"
                              />
                            </div>
                          </div>
                          <div className="cms-field" style={{ margin: 0 }}>
                            <label className="cms-label">Heading Text</label>
                            <input
                              className="cms-input"
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(index, {
                                  ...block,
                                  text: e.target.value,
                                  id: block.id || slugifyBlog(e.target.value),
                                })
                              }
                              placeholder="Enter section heading..."
                            />
                          </div>
                        </div>
                      ) : null}

                      {block.type === "paragraph" ? (
                        <div className="cms-field" style={{ margin: 0 }}>
                          <label className="cms-label">Content</label>
                          <JoditEditorWrapper
                            value={block.text}
                            height={360}
                            placeholder="Write your blog content..."
                            onChange={(html) =>
                              updateBlock(index, { ...block, text: html })
                            }
                          />
                        </div>
                      ) : null}

                      {block.type === "code" ? (
                        <div className="cms-stack" style={{ gap: 10 }}>
                          <div className="cms-grid cms-grid-2" style={{ gap: 10 }}>
                            <div className="cms-field" style={{ margin: 0 }}>
                              <label className="cms-label">Language</label>
                              <input
                                className="cms-input"
                                value={block.language}
                                onChange={(e) =>
                                  updateBlock(index, { ...block, language: e.target.value })
                                }
                                placeholder="tsx, ts, js, bash, css..."
                              />
                            </div>
                            <div className="cms-field" style={{ margin: 0 }}>
                              <label className="cms-label">Filename (optional)</label>
                              <input
                                className="cms-input"
                                value={block.filename ?? ""}
                                onChange={(e) =>
                                  updateBlock(index, {
                                    ...block,
                                    filename: e.target.value || undefined,
                                  })
                                }
                                placeholder="src/utils/apiResponse.ts"
                              />
                            </div>
                          </div>
                          <div className="cms-field" style={{ margin: 0 }}>
                            <label className="cms-label">Code</label>
                            <textarea
                              className="cms-textarea"
                              rows={6}
                              value={block.code}
                              onChange={(e) =>
                                updateBlock(index, { ...block, code: e.target.value })
                              }
                              placeholder="// Paste or write your code snippet here"
                              style={{
                                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                fontSize: 12.5,
                                lineHeight: 1.55,
                              }}
                            />
                          </div>
                        </div>
                      ) : null}

                      {block.type === "callout" ? (
                        <div className="cms-stack" style={{ gap: 10 }}>
                          <div className="cms-grid cms-grid-3" style={{ gap: 10 }}>
                            <div className="cms-field" style={{ margin: 0, gridColumn: "span 2" }}>
                              <label className="cms-label">Callout Title</label>
                              <input
                                className="cms-input"
                                value={block.title}
                                onChange={(e) =>
                                  updateBlock(index, { ...block, title: e.target.value })
                                }
                                placeholder="Practical Rule of Thumb"
                              />
                            </div>
                            <div className="cms-field" style={{ margin: 0 }}>
                              <label className="cms-label">Tone</label>
                              <select
                                className="cms-select"
                                value={block.tone ?? "neutral"}
                                onChange={(e) =>
                                  updateBlock(index, {
                                    ...block,
                                    tone: e.target.value === "accent" ? "accent" : "neutral",
                                  })
                                }
                              >
                                <option value="accent">Accent</option>
                                <option value="neutral">Neutral</option>
                              </select>
                            </div>
                          </div>
                          <div className="cms-field" style={{ margin: 0 }}>
                            <label className="cms-label">Description</label>
                            <textarea
                              className="cms-textarea"
                              rows={2}
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(index, { ...block, text: e.target.value })
                              }
                              placeholder="Enter key takeaway or warning..."
                            />
                          </div>
                        </div>
                      ) : null}

                      {block.type === "quote" ? (
                        <div className="cms-stack" style={{ gap: 10 }}>
                          <div className="cms-field" style={{ margin: 0 }}>
                            <label className="cms-label">Quote Text</label>
                            <textarea
                              className="cms-textarea"
                              rows={2}
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(index, { ...block, text: e.target.value })
                              }
                              placeholder="Good architecture rarely looks clever..."
                            />
                          </div>
                          <div className="cms-field" style={{ margin: 0 }}>
                            <label className="cms-label">Attribution (optional)</label>
                            <input
                              className="cms-input"
                              value={block.attribution ?? ""}
                              onChange={(e) =>
                                updateBlock(index, {
                                  ...block,
                                  attribution: e.target.value || undefined,
                                })
                              }
                              placeholder="Author or source name"
                            />
                          </div>
                        </div>
                      ) : null}

                      {block.type === "list" ? (
                        <div className="cms-stack" style={{ gap: 10 }}>
                          <div className="cms-row-between">
                            <div className="cms-row" style={{ gap: 8 }}>
                              <button
                                type="button"
                                className={`cms-btn cms-btn-sm ${!block.ordered ? "cms-btn-primary" : "cms-btn-secondary"}`}
                                onClick={() => updateBlock(index, { ...block, ordered: false })}
                              >
                                Unordered (Bullets)
                              </button>
                              <button
                                type="button"
                                className={`cms-btn cms-btn-sm ${block.ordered ? "cms-btn-primary" : "cms-btn-secondary"}`}
                                onClick={() => updateBlock(index, { ...block, ordered: true })}
                              >
                                Ordered (Numbered)
                              </button>
                            </div>
                            <button
                              type="button"
                              className="cms-btn cms-btn-secondary cms-btn-sm"
                              onClick={() =>
                                updateBlock(index, { ...block, items: [...block.items, ""] })
                              }
                            >
                              <Plus size={13} /> Add Item
                            </button>
                          </div>

                          <div className="cms-stack" style={{ gap: 8 }}>
                            {block.items.map((item, itemIdx) => (
                              <div key={itemIdx} className="cms-row" style={{ gap: 8 }}>
                                <span
                                  style={{
                                    width: 24,
                                    fontSize: 12,
                                    color: "var(--cms-text-muted)",
                                    textAlign: "right",
                                    flexShrink: 0,
                                  }}
                                >
                                  {block.ordered ? `${itemIdx + 1}.` : "•"}
                                </span>
                                <input
                                  className="cms-input"
                                  value={item}
                                  onChange={(e) => {
                                    const nextItems = block.items.map((it, i) =>
                                      i === itemIdx ? e.target.value : it,
                                    );
                                    updateBlock(index, { ...block, items: nextItems });
                                  }}
                                  placeholder={`List item ${itemIdx + 1}`}
                                />
                                <button
                                  type="button"
                                  className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
                                  disabled={block.items.length <= 1}
                                  onClick={() =>
                                    updateBlock(index, {
                                      ...block,
                                      items: block.items.filter((_, i) => i !== itemIdx),
                                    })
                                  }
                                  aria-label="Remove list item"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BlockInlinePreview({
  block,
  copied,
  onCopyCode,
}: {
  block: BlogContentBlock;
  copied: boolean;
  onCopyCode: () => void;
}) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--cms-text)", margin: 0 }}>
          {block.text || "Untitled heading"}
        </h2>
      ) : (
        <h3 style={{ fontSize: 16.5, fontWeight: 650, color: "var(--cms-text)", margin: 0 }}>
          {block.text || "Untitled subheading"}
        </h3>
      );
    case "paragraph": {
      const isHtml = /<[a-z][\s\S]*>/i.test(block.text);
      return (
        <div style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--cms-text-secondary)", margin: 0 }}>
          {isHtml ? (
            <div dangerouslySetInnerHTML={{ __html: block.text }} />
          ) : (
            <span>{block.text || "Empty paragraph"}</span>
          )}
          {block.link?.label ? (
            <>
              {" "}
              <a
                href={block.link.href}
                target={block.link.external ? "_blank" : undefined}
                rel={block.link.external ? "noreferrer noopener" : undefined}
                style={{ color: "var(--cms-info)", textDecoration: "underline" }}
              >
                {block.link.label}
              </a>
            </>
          ) : null}
        </div>
      );
    }
    case "code":
      return (
        <div
          style={{
            borderRadius: 8,
            overflow: "hidden",
            border: "1px solid #27272a",
            background: "#0f0f11",
            color: "#e4e4e7",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "6px 12px",
              background: "#18181b",
              fontSize: 11.5,
              fontFamily: "monospace",
            }}
          >
            <span>{block.filename || block.language || "code"}</span>
            <button
              type="button"
              onClick={onCopyCode}
              style={{
                background: "transparent",
                border: "none",
                color: copied ? "#4ade80" : "#a1a1aa",
                cursor: "pointer",
                fontSize: 11.5,
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: 12,
              fontSize: 12,
              overflowX: "auto",
              lineHeight: 1.55,
            }}
          >
            <code>{block.code || "// Empty code block"}</code>
          </pre>
        </div>
      );
    case "callout":
      return (
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 8,
            borderLeft: `3px solid ${block.tone === "accent" ? "var(--cms-info)" : "var(--cms-border-strong)"}`,
            background: block.tone === "accent" ? "var(--cms-info-soft)" : "var(--cms-surface-subtle)",
          }}
        >
          <div style={{ fontWeight: 650, fontSize: 13, color: "var(--cms-text)", marginBottom: 4 }}>
            {block.title || "Callout Title"}
          </div>
          <div style={{ fontSize: 13, color: "var(--cms-text-secondary)" }}>
            {block.text || "Callout description..."}
          </div>
        </div>
      );
    case "quote":
      return (
        <blockquote
          style={{
            margin: 0,
            padding: "8px 16px",
            borderLeft: "3px solid var(--cms-brand)",
            fontStyle: "italic",
            fontSize: 14,
            color: "var(--cms-text)",
          }}
        >
          “{block.text || "Empty quote"}”
          {block.attribution ? (
            <footer style={{ marginTop: 4, fontSize: 12, fontStyle: "normal", color: "var(--cms-text-muted)" }}>
              — {block.attribution}
            </footer>
          ) : null}
        </blockquote>
      );
    case "list":
      return block.ordered ? (
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.65, color: "var(--cms-text-secondary)" }}>
          {block.items.map((item, idx) => (
            <li key={idx}>{item || "(Empty item)"}</li>
          ))}
        </ol>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.65, color: "var(--cms-text-secondary)" }}>
          {block.items.map((item, idx) => (
            <li key={idx}>{item || "(Empty item)"}</li>
          ))}
        </ul>
      );
  }
}
