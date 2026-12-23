"use client";

import { ExternalLink, Eye, Monitor, Smartphone, X } from "lucide-react";
import { useState } from "react";
import { useCms } from "@/lib/cms";

export function PreviewModal() {
  const { state, previewOpen, setPreviewOpen } = useCms();
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  if (!previewOpen) return null;

  const publishedProjects = [...state.projects]
    .filter((p) => p.status === "published")
    .sort((a, b) => a.order - b.order);
  const visibleServices = [...state.services]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
  const visibleTestimonials = [...state.testimonials]
    .filter((t) => t.visible)
    .sort((a, b) => a.order - b.order);
  const visibleStats = [...state.statistics].sort((a, b) => a.order - b.order);
  const visibleHeaderLinks = [...state.navigation.headerLinks]
    .filter((l) => l.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div
      className="cms-overlay is-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setPreviewOpen(false);
      }}
    >
      <div className="cms-modal is-preview" role="dialog" aria-modal="true" aria-label="Live Website Preview">
        <div className="cms-modal-head">
          <div className="cms-row">
            <Eye size={16} />
            <h3 style={{ fontSize: 15, fontWeight: 650 }}>Live Website Preview</h3>
            <span className="cms-badge cms-badge-success">Synced with CMS state</span>
          </div>
          <div className="cms-row">
            <div style={{ display: "inline-flex", border: "1px solid var(--cms-border)", borderRadius: 6, overflow: "hidden" }}>
              <button
                type="button"
                className={`cms-btn cms-btn-sm ${viewport === "desktop" ? "cms-btn-primary" : "cms-btn-ghost"}`}
                style={{ borderRadius: 0 }}
                onClick={() => setViewport("desktop")}
              >
                <Monitor size={14} /> Desktop
              </button>
              <button
                type="button"
                className={`cms-btn cms-btn-sm ${viewport === "mobile" ? "cms-btn-primary" : "cms-btn-ghost"}`}
                style={{ borderRadius: 0 }}
                onClick={() => setViewport("mobile")}
              >
                <Smartphone size={14} /> Mobile
              </button>
            </div>
            <a href="/" target="_blank" rel="noreferrer" className="cms-btn cms-btn-secondary cms-btn-sm">
              <ExternalLink size={13} /> Open Live Site
            </a>
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon"
              onClick={() => setPreviewOpen(false)}
              aria-label="Close preview"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="cms-modal-body" style={{ background: "#eeede9", display: "flex", justifyContent: "center" }}>
          <div
            style={{
              width: viewport === "mobile" ? 390 : "100%",
              maxWidth: 1080,
              background: "#ffffff",
              color: "#151412",
              borderRadius: 12,
              border: "1px solid #dedbd4",
              overflow: "hidden",
              boxShadow: "0 12px 36px rgba(0,0,0,0.08)",
              transition: "width 0.2s ease",
              height: "fit-content",
            }}
          >
            {/* Preview Header */}
            <div style={{ padding: "14px 24px", borderBottom: "1px solid #eceae4", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 14, color: "#151412" }}>{state.navigation.brandName}</strong>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 12.5, color: "#5c5a54" }}>
                {visibleHeaderLinks.map((link) => (
                  <span key={link.id}>{link.label}</span>
                ))}
              </div>
            </div>

            {/* Preview Hero */}
            <div style={{ padding: "44px 28px", borderBottom: "1px solid #eceae4", display: "grid", gridTemplateColumns: viewport === "mobile" ? "1fr" : "1.3fr 0.7fr", gap: 28, alignItems: "center" }}>
              <div>
                {state.hero.isAvailable ? (
                  <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, background: "#dcfce7", color: "#15803d", fontSize: 11.5, fontWeight: 600, marginBottom: 14 }}>
                    ● {state.hero.availabilityText}
                  </span>
                ) : null}
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#ea580c", marginBottom: 8 }}>
                  {state.hero.displayTitle}
                </div>
                <h1 style={{ fontSize: viewport === "mobile" ? 26 : 36, fontWeight: 700, lineHeight: 1.15, color: "#151412", marginBottom: 10 }}>
                  {state.hero.heading}
                </h1>
                <p style={{ fontSize: 15, color: "#4a4843", marginBottom: 18 }}>
                  {state.hero.subheading}
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
                  {state.hero.highlights.map((h) => (
                    <span key={h} style={{ padding: "4px 10px", borderRadius: 6, background: "#f5f4f0", border: "1px solid #e5e3dd", fontSize: 12 }}>
                      {h}
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {state.hero.ctaButtons.map((btn) => (
                    <span
                      key={btn.id}
                      style={{
                        padding: "9px 16px",
                        borderRadius: 7,
                        fontSize: 12.5,
                        fontWeight: 600,
                        background: btn.variant === "primary" ? "#151412" : "#ffffff",
                        color: btn.variant === "primary" ? "#ffffff" : "#151412",
                        border: "1px solid #151412",
                      }}
                    >
                      {btn.label}
                    </span>
                  ))}
                </div>
              </div>
              {state.hero.profileImage ? (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <img
                    src={state.hero.profileImage}
                    alt={state.hero.heading}
                    style={{ maxHeight: 240, maxWidth: "100%", objectFit: "contain", borderRadius: 10, background: "#f7f6f3", padding: 10 }}
                  />
                </div>
              ) : null}
            </div>

            {/* Preview Stats */}
            <div style={{ padding: "24px 28px", background: "#faf9f7", borderBottom: "1px solid #eceae4", display: "grid", gridTemplateColumns: viewport === "mobile" ? "repeat(2, 1fr)" : `repeat(${Math.min(visibleStats.length, 4)}, 1fr)`, gap: 16 }}>
              {visibleStats.map((stat) => (
                <div key={stat.id}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#151412" }}>
                    {stat.value}
                    {stat.suffix}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: "#3d3b37" }}>{stat.title}</div>
                  <div style={{ fontSize: 11.5, color: "#76736c" }}>{stat.description}</div>
                </div>
              ))}
            </div>

            {/* Preview About */}
            <div style={{ padding: "32px 28px", borderBottom: "1px solid #eceae4" }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8a877f", marginBottom: 6 }}>
                {state.about.subheading}
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 650, color: "#151412", marginBottom: 12 }}>
                {state.about.heading}
              </h2>
              <p style={{ fontSize: 13.5, color: "#5c5a54", lineHeight: 1.6 }}>
                {state.about.paragraphs[0]}
              </p>
            </div>

            {/* Preview Published Projects */}
            <div style={{ padding: "32px 28px", borderBottom: "1px solid #eceae4" }}>
              <h2 style={{ fontSize: 18, fontWeight: 650, color: "#151412", marginBottom: 14 }}>
                Published Projects ({publishedProjects.length})
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: viewport === "mobile" ? "1fr" : "repeat(2, 1fr)", gap: 16 }}>
                {publishedProjects.map((project) => (
                  <div key={project.id} style={{ border: "1px solid #e5e3dd", borderRadius: 10, overflow: "hidden" }}>
                    <img src={project.thumbnail} alt={project.title} style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }} />
                    <div style={{ padding: 14 }}>
                      <div style={{ fontSize: 14, fontWeight: 650, color: "#151412" }}>{project.title}</div>
                      <p style={{ fontSize: 12.5, color: "#5c5a54", marginTop: 4 }}>{project.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Visible Services */}
            <div style={{ padding: "32px 28px", borderBottom: "1px solid #eceae4" }}>
              <h2 style={{ fontSize: 18, fontWeight: 650, color: "#151412", marginBottom: 14 }}>
                Services ({visibleServices.length})
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: viewport === "mobile" ? "1fr" : "repeat(2, 1fr)", gap: 12 }}>
                {visibleServices.map((srv) => (
                  <div key={srv.id} style={{ padding: 14, border: "1px solid #e5e3dd", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#ea580c" }}>{srv.number}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#151412" }}>{srv.title}</div>
                    <p style={{ fontSize: 12, color: "#5c5a54", marginTop: 4 }}>{srv.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Testimonials */}
            {visibleTestimonials.length > 0 ? (
              <div style={{ padding: "28px", borderBottom: "1px solid #eceae4", background: "#faf9f7" }}>
                <h2 style={{ fontSize: 16, fontWeight: 650, color: "#151412", marginBottom: 12 }}>
                  Testimonials
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: viewport === "mobile" ? "1fr" : "repeat(2, 1fr)", gap: 12 }}>
                  {visibleTestimonials.map((t) => (
                    <blockquote key={t.id} style={{ margin: 0, padding: 14, background: "#fff", border: "1px solid #e5e3dd", borderRadius: 8 }}>
                      <p style={{ fontSize: 12.5, color: "#3d3b37", marginBottom: 8 }}>“{t.quote}”</p>
                      <footer style={{ fontSize: 12, fontWeight: 600, color: "#151412" }}>
                        {t.clientName} · <span style={{ fontWeight: 400, color: "#76736c" }}>{t.company}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Preview Footer */}
            <div style={{ padding: "24px 28px", background: "#151412", color: "#e5e3dd", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 12 }}>
              <span>{state.navigation.copyrightText}</span>
              <span style={{ color: "#a1a1aa" }}>{state.contact.email}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
