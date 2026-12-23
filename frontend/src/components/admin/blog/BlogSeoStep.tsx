"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Globe,
  KeyRound,
  Link2,
  Monitor,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  Tag,
} from "lucide-react";
import { PROFILE } from "@/lib/profile";
import type { AdminBlogPost } from "@/types/cms";
import { slugifyBlog } from "./blogUtils";

interface BlogSeoStepProps {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  category: string;
  coverImage: string;
  seo: NonNullable<AdminBlogPost["seo"]>;
  onChangeSeo: (patch: Partial<NonNullable<AdminBlogPost["seo"]>>) => void;
}

function getBarColor(length: number, idealMax: number): string {
  if (length === 0) return "var(--cms-border-strong)";
  if (length > idealMax) return "var(--cms-danger)";
  if (length > idealMax * 0.9) return "var(--cms-warning)";
  return "var(--cms-success)";
}

export function BlogSeoStep({
  title,
  slug,
  excerpt,
  tags,
  category,
  coverImage,
  seo,
  onChangeSeo,
}: BlogSeoStepProps) {
  const [snippetMode, setSnippetMode] = useState<"desktop" | "mobile">("desktop");

  const siteUrl = PROFILE.contact.portfolioUrl.replace(/\/$/, "");
  const domain = useMemo(() => {
    try {
      return new URL(siteUrl).hostname;
    } catch {
      return siteUrl.replace(/^https?:\/\//, "");
    }
  }, [siteUrl]);

  const effectiveTitle = seo.seoTitle?.trim() || (title ? `${title} | ${PROFILE.fullName}` : `Untitled Article | ${PROFILE.fullName}`);
  const effectiveDesc =
    seo.metaDescription?.trim() || excerpt.trim() || "Add a short meta description to preview how this article appears in Google Search.";
  const effectiveSlug = slug.trim() || slugifyBlog(title) || "article-slug";
  const autoCanonical = `${siteUrl}/blog/${effectiveSlug}`;
  const isCustomCanonical = Boolean(seo.canonicalUrl?.trim()) && seo.canonicalUrl?.trim() !== autoCanonical;
  const effectiveCanonical = seo.canonicalUrl?.trim() || autoCanonical;

  const keywords = seo.keywords ?? [];
  const keywordsString = keywords.join(", ");

  const titleLen = (seo.seoTitle ?? "").length || (title ? `${title} | ${PROFILE.fullName}`.length : 0);
  const descLen = (seo.metaDescription ?? "").length || excerpt.trim().length;

  const suggestions = useMemo(() => {
    const raw = [
      category,
      ...tags,
      ...title
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 4),
    ];
    const unique: string[] = [];
    for (const item of raw) {
      const normalized = item.trim();
      if (!normalized) continue;
      if (
        unique.some((u) => u.toLowerCase() === normalized.toLowerCase()) ||
        keywords.some((k) => k.toLowerCase() === normalized.toLowerCase())
      ) {
        continue;
      }
      unique.push(normalized);
      if (unique.length >= 6) break;
    }
    return unique;
  }, [category, tags, title, keywords]);

  const handleKeywordsInput = (raw: string) => {
    const parsed = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    onChangeSeo({ keywords: parsed });
  };

  const addKeyword = (word: string) => {
    if (keywords.some((k) => k.toLowerCase() === word.toLowerCase())) return;
    onChangeSeo({ keywords: [...keywords, word] });
  };

  const handleSyncFromTags = () => {
    const merged = Array.from(new Set([...keywords, ...tags]));
    onChangeSeo({ keywords: merged });
  };

  const handleAutoCanonical = () => {
    onChangeSeo({ canonicalUrl: autoCanonical });
  };

  const visibleKeywords = keywords.slice(0, 5);
  const extraKeywords = Math.max(0, keywords.length - visibleKeywords.length);

  return (
    <div className="cms-seo-layout">
      {/* Left Column: SEO Form Controls */}
      <div className="cms-seo-panel cms-stack" style={{ gap: 18 }}>
        {/* SEO Meta Title */}
        <div className="cms-field" style={{ margin: 0 }}>
          <div className="cms-row-between">
            <label className="cms-label" htmlFor="seo-title" style={{ margin: 0 }}>
              SEO Meta Title
            </label>
            <span
              className="cms-seo-counter"
              style={{ color: titleLen > 60 ? "var(--cms-danger)" : "var(--cms-text-muted)" }}
            >
              {titleLen}/60 recommended
            </span>
          </div>
          <input
            id="seo-title"
            className="cms-input"
            value={seo.seoTitle ?? ""}
            onChange={(e) => onChangeSeo({ seoTitle: e.target.value })}
            placeholder={title ? `${title} | ${PROFILE.fullName}` : "Custom search title"}
          />
          <div className="cms-seo-meter">
            <div
              className="cms-seo-meter-fill"
              style={{
                width: `${Math.min(100, (titleLen / 60) * 100)}%`,
                background: getBarColor(titleLen, 60),
              }}
            />
          </div>
        </div>

        {/* SEO Meta Description */}
        <div className="cms-field" style={{ margin: 0 }}>
          <div className="cms-row-between">
            <label className="cms-label" htmlFor="seo-desc" style={{ margin: 0 }}>
              SEO Meta Description
            </label>
            <span
              className="cms-seo-counter"
              style={{ color: descLen > 160 ? "var(--cms-danger)" : "var(--cms-text-muted)" }}
            >
              {descLen}/160 recommended
            </span>
          </div>
          <textarea
            id="seo-desc"
            className="cms-textarea"
            rows={3}
            value={seo.metaDescription ?? ""}
            onChange={(e) => onChangeSeo({ metaDescription: e.target.value })}
            placeholder={excerpt || "Write a compelling search snippet summary..."}
          />
          <div className="cms-seo-meter">
            <div
              className="cms-seo-meter-fill"
              style={{
                width: `${Math.min(100, (descLen / 160) * 100)}%`,
                background: getBarColor(descLen, 160),
              }}
            />
          </div>
        </div>

        {/* SEO Meta Keywords */}
        <div className="cms-field" style={{ margin: 0 }}>
          <div className="cms-row-between" style={{ flexWrap: "wrap", gap: 6 }}>
            <label
              className="cms-label"
              htmlFor="seo-keywords"
              style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <KeyRound size={13} style={{ color: "var(--cms-info)" }} />
              SEO Meta Keywords
            </label>
            <div className="cms-row" style={{ gap: 8 }}>
              <button
                type="button"
                className="cms-seo-inline-btn"
                onClick={handleSyncFromTags}
                disabled={tags.length === 0}
              >
                <Tag size={12} /> Sync from Tags
              </button>
              <span className="cms-seo-counter">{keywords.length} keywords</span>
            </div>
          </div>
          <input
            id="seo-keywords"
            className="cms-input"
            value={keywordsString}
            onChange={(e) => handleKeywordsInput(e.target.value)}
            placeholder="next.js, react, typescript, full stack"
          />
          <p style={{ fontSize: 11.5, color: "var(--cms-text-muted)", margin: "4px 0 0" }}>
            Comma-separated target search keywords for search crawler indexing.
          </p>
          {suggestions.length > 0 ? (
            <div className="cms-row" style={{ gap: 6, flexWrap: "wrap", marginTop: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--cms-text-muted)", letterSpacing: "0.04em" }}>
                SUGGESTIONS:
              </span>
              {suggestions.map((word) => (
                <button
                  key={word}
                  type="button"
                  className="cms-seo-suggest-chip"
                  onClick={() => addKeyword(word)}
                >
                  + {word}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Canonical URL */}
        <div className="cms-field" style={{ margin: 0 }}>
          <div className="cms-row-between" style={{ flexWrap: "wrap", gap: 6 }}>
            <label
              className="cms-label"
              htmlFor="seo-canonical"
              style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <Link2 size={13} style={{ color: "var(--cms-info)" }} />
              Canonical URL
            </label>
            <button
              type="button"
              className="cms-seo-inline-btn"
              onClick={handleAutoCanonical}
            >
              <RefreshCw size={12} /> Auto-pick from Title
            </button>
          </div>
          <input
            id="seo-canonical"
            className="cms-input"
            value={seo.canonicalUrl ?? ""}
            onChange={(e) => onChangeSeo({ canonicalUrl: e.target.value })}
            placeholder={autoCanonical}
          />
          <div className="cms-seo-canonical-box">
            <div className="cms-row-between" style={{ gap: 8, marginBottom: 4 }}>
              <span className="cms-seo-canonical-label">CANONICAL INDEX TARGET:</span>
              <span className="cms-seo-resolved">
                <CheckCircle2 size={12} />
                {isCustomCanonical ? "CUSTOM" : "AUTO-RESOLVED"}
              </span>
            </div>
            <div className="cms-seo-canonical-url" title={effectiveCanonical}>
              {effectiveCanonical}
            </div>
            <div style={{ fontSize: 11, color: "var(--cms-text-muted)", marginTop: 3 }}>
              Picks automatically based on domain + <code>/blog/{effectiveSlug}</code>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Live Search & Social Previews */}
      <div className="cms-stack" style={{ gap: 16 }}>
        {/* Google Search Snippet Card */}
        <div className="cms-seo-preview-card">
          <div className="cms-row-between" style={{ marginBottom: 14 }}>
            <span className="cms-seo-preview-heading">
              <Search size={13} /> GOOGLE SEARCH SNIPPET
            </span>
            <div className="cms-row" style={{ gap: 4 }}>
              <button
                type="button"
                className={`cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm ${snippetMode === "desktop" ? "is-active-tint" : ""}`}
                onClick={() => setSnippetMode("desktop")}
                aria-label="Desktop preview"
                title="Desktop preview"
              >
                <Monitor size={13} />
              </button>
              <button
                type="button"
                className={`cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm ${snippetMode === "mobile" ? "is-active-tint" : ""}`}
                onClick={() => setSnippetMode("mobile")}
                aria-label="Mobile preview"
                title="Mobile preview"
              >
                <Smartphone size={13} />
              </button>
            </div>
          </div>

          <div
            className="cms-seo-serp"
            style={{ maxWidth: snippetMode === "mobile" ? 320 : "100%" }}
          >
            <div className="cms-seo-serp-site">
              <span className="cms-seo-serp-avatar">
                {PROFILE.firstName.slice(0, 1).toUpperCase()}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--cms-text)" }}>
                  {domain}
                </div>
                <div className="cms-seo-serp-url">
                  {siteUrl} › blog › {effectiveSlug}
                </div>
              </div>
            </div>

            <div className="cms-seo-serp-title">{effectiveTitle}</div>
            <p className="cms-seo-serp-desc">{effectiveDesc}</p>

            {keywords.length > 0 ? (
              <div className="cms-seo-serp-kw">
                <div className="cms-seo-canonical-label" style={{ marginBottom: 6 }}>
                  INDEXED KEYWORDS ({keywords.length}):
                </div>
                <div className="cms-row" style={{ gap: 5, flexWrap: "wrap" }}>
                  {visibleKeywords.map((kw) => (
                    <span key={kw} className="cms-seo-kw-chip">
                      {kw}
                    </span>
                  ))}
                  {extraKeywords > 0 ? (
                    <span style={{ fontSize: 11, color: "var(--cms-text-muted)", alignSelf: "center" }}>
                      +{extraKeywords} more
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Open Graph Social Card */}
        <div className="cms-seo-preview-card">
          <div className="cms-row-between" style={{ marginBottom: 12, gap: 10 }}>
            <span className="cms-seo-preview-heading" style={{ color: "var(--cms-info)" }}>
              <Share2 size={13} /> OPEN GRAPH SOCIAL CARD
            </span>
            <span className="cms-seo-resolved">
              <Globe size={12} /> AUTO-PICKED
            </span>
          </div>

          <div className="cms-seo-og-card">
            <div className="cms-seo-og-media">
              {coverImage ? (
                <img src={coverImage} alt={title || "Open Graph preview"} />
              ) : (
                <div className="cms-blog-cover-empty">16:9 OG Image</div>
              )}
            </div>
            <div className="cms-seo-og-body">
              <div className="cms-seo-og-domain">{domain.toUpperCase()}</div>
              <div className="cms-seo-og-title">{effectiveTitle}</div>
              <p className="cms-seo-og-desc">{effectiveDesc}</p>
            </div>
          </div>

          <p style={{ fontSize: 11.5, color: "var(--cms-text-muted)", margin: "10px 0 0" }}>
            Automatically uses your featured image, SEO title, and meta description.
          </p>
        </div>
      </div>
    </div>
  );
}
