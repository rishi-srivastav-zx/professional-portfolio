"use client";

import { useState } from "react";
import { ArrowUpRight, FileText, LayoutGrid, Star, X } from "lucide-react";
import { BlogArticleContent } from "@/components/blog/BlogArticleContent";
import { BlogFeatured } from "@/components/blog/BlogFeatured";
import { formatBlogDate, PROFILE } from "@/lib";
import type { BlogPost } from "@/types";
import "@/components/blog/blog.css";

type PreviewTab = "article" | "card" | "featured";

interface BlogPreviewModalProps {
  open: boolean;
  post: BlogPost;
  onClose: () => void;
}

export function BlogPreviewModal({ open, post, onClose }: BlogPreviewModalProps) {
  const [tab, setTab] = useState<PreviewTab>("article");

  if (!open) return null;

  return (
    <div
      className="cms-overlay is-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cms-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Preview: ${post.title}`}
        style={{ width: "min(1060px, 96vw)", maxHeight: "90vh" }}
      >
        <div className="cms-modal-head" style={{ gap: 12, flexWrap: "wrap" }}>
          <div>
            <h3 style={{ fontSize: 15.5, fontWeight: 650 }}>Live Blog Preview</h3>
            <p style={{ fontSize: 12, color: "var(--cms-text-muted)", marginTop: 2 }}>
              Reflects current editor state · Reuses public blog components
            </p>
          </div>

          <div className="cms-row" style={{ gap: 6 }}>
            <button
              type="button"
              className={`cms-btn cms-btn-sm ${tab === "card" ? "cms-btn-primary" : "cms-btn-secondary"}`}
              onClick={() => setTab("card")}
            >
              <LayoutGrid size={13} /> Listing Card
            </button>
            <button
              type="button"
              className={`cms-btn cms-btn-sm ${tab === "featured" ? "cms-btn-primary" : "cms-btn-secondary"}`}
              onClick={() => setTab("featured")}
            >
              <Star size={13} /> Featured Card
            </button>
            <button
              type="button"
              className={`cms-btn cms-btn-sm ${tab === "article" ? "cms-btn-primary" : "cms-btn-secondary"}`}
              onClick={() => setTab("article")}
            >
              <FileText size={13} /> Article Detail
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div
          className="cms-modal-body"
          style={{
            padding: 0,
            background: "#f5f5f5",
            overflowY: "auto",
            maxHeight: "calc(90vh - 76px)",
          }}
        >
          <div className="blg-page" style={{ minHeight: "auto", paddingBottom: 32 }}>
            {tab === "card" ? (
              <div style={{ maxWidth: 440, margin: "32px auto", padding: "0 16px" }}>
                <article className="blg-card">
                  <div className="blg-card-media">
                    <img
                      src={post.coverImage}
                      alt={post.coverAlt}
                      width={1344}
                      height={756}
                    />
                  </div>
                  <div className="blg-card-top">
                    <span className="blg-cat-pill">{post.category}</span>
                    <div className="blg-meta-row">
                      <span>{formatBlogDate(post.publishedAt)}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                  <h3 className="blg-card-title">{post.title}</h3>
                  <p className="blg-card-excerpt">{post.excerpt}</p>
                  <div className="blg-card-footer">
                    <span className="blg-inline-link">
                      Read Article
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </article>
              </div>
            ) : null}

            {tab === "featured" ? (
              <div style={{ paddingTop: 12 }}>
                <BlogFeatured post={post} />
              </div>
            ) : null}

            {tab === "article" ? (
              <article>
                <header className="blg-article-hero" style={{ paddingTop: 32, paddingBottom: 24 }}>
                  <div className="blg-container">
                    <div className="blg-meta-row" style={{ marginBottom: 14 }}>
                      <span className="blg-cat-pill is-accent">{post.category}</span>
                      <span>{formatBlogDate(post.publishedAt)}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h1 className="blg-article-title" style={{ fontSize: "clamp(1.9rem, 3.2vw, 2.8rem)" }}>
                      {post.title}
                    </h1>
                    <p className="blg-article-excerpt">{post.excerpt}</p>
                    <div className="blg-author-chip" style={{ marginTop: 18 }}>
                      <img
                        className="blg-author-avatar"
                        src="/assets/images/thumbs/rishi-footer-thumb.png"
                        alt={PROFILE.fullName}
                        width={42}
                        height={42}
                      />
                      <div>
                        <p className="blg-author-name">{PROFILE.fullName}</p>
                        <p className="blg-author-role">{PROFILE.shortRole}</p>
                      </div>
                    </div>
                  </div>
                </header>

                <div className="blg-container">
                  <div className="blg-article-cover" style={{ marginBottom: 28 }}>
                    <img
                      src={post.coverImage}
                      alt={post.coverAlt}
                      width={1344}
                      height={756}
                    />
                  </div>
                  <div style={{ maxWidth: 780, margin: "0 auto" }}>
                    <BlogArticleContent blocks={post.content} />
                    {post.tags.length > 0 ? (
                      <div className="blg-tags-row">
                        {post.tags.map((tag) => (
                          <span key={tag} className="blg-cat-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <aside className="blg-author-card" aria-label="About the author">
                      <img
                        className="blg-author-card-avatar"
                        src={post.author?.avatar || "/assets/images/thumbs/rishi-footer-thumb.png"}
                        alt={post.author?.name || PROFILE.fullName}
                        width={56}
                        height={56}
                      />
                      <div className="blg-author-card-body">
                        <div className="blg-author-card-top">
                          <div>
                            <span className="blg-author-card-label">Written By</span>
                            <h2 className="blg-author-card-name">
                              {post.author?.name || PROFILE.fullName}
                            </h2>
                            <p className="blg-author-card-role">
                              {post.author?.role || PROFILE.shortRole}
                            </p>
                          </div>
                          <div className="blg-author-card-links">
                            {(post.author?.linkedinUrl ?? PROFILE.contact.linkedinUrl) ? (
                              <a
                                href={post.author?.linkedinUrl ?? PROFILE.contact.linkedinUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="blg-inline-link"
                              >
                                LinkedIn
                              </a>
                            ) : null}
                            {(post.author?.email ?? PROFILE.contact.email) ? (
                              <a
                                href={`mailto:${post.author?.email ?? PROFILE.contact.email}`}
                                className="blg-inline-link"
                              >
                                Email
                              </a>
                            ) : null}
                            {(post.author?.portfolioUrl ?? PROFILE.contact.portfolioUrl) ? (
                              <a
                                href={post.author?.portfolioUrl ?? PROFILE.contact.portfolioUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="blg-inline-link"
                              >
                                Portfolio
                              </a>
                            ) : null}
                          </div>
                        </div>
                        <p className="blg-author-card-bio">
                          {post.author?.bio ||
                            "Full Stack Developer building scalable apps with React, Next.js, Node.js, TypeScript, and MongoDB."}
                        </p>
                      </div>
                    </aside>
                  </div>
                </div>
              </article>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
