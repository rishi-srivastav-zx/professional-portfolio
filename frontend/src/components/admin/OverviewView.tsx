"use client";

import {
  ArrowUpRight,
  Clock,
  FileEdit,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  MessageSquareQuote,
  Plus,
} from "lucide-react";
import { useCms } from "@/lib/cms";
import type { AdminSectionId } from "@/types/cms";
import { formatRelativeTime } from "./AdminPrimitives";

export function OverviewView() {
  const { state, setActiveSection, setPreviewOpen } = useCms();

  const publishedProjects = state.projects.filter((p) => p.status === "published").length;
  const draftProjects = state.projects.filter((p) => p.status === "draft").length;
  const visibleServices = state.services.filter((s) => s.visible).length;

  const totalSections = 11;
  const completionChecks = [
    Boolean(state.hero.heading && state.hero.subheading),
    state.about.paragraphs.length > 0,
    publishedProjects > 0,
    state.experience.length > 0,
    visibleServices > 0,
    state.skills.length > 0,
    state.statistics.length > 0,
    state.testimonials.length > 0,
    Boolean(state.contact.email && state.contact.phone),
    state.navigation.headerLinks.length > 0,
    state.seoPages.every((p) => p.seoTitle && p.metaDescription),
  ];
  const completedCount = completionChecks.filter(Boolean).length;
  const completionPercent = Math.round((completedCount / totalSections) * 100);

  const lastUpdateIso =
    [
      state.hero.updatedAt,
      state.about.updatedAt,
      state.contact.updatedAt,
      state.navigation.updatedAt,
      ...state.projects.map((p) => p.updatedAt),
    ]
      .sort()
      .at(-1) ?? state.hero.updatedAt;

  const sectionTable: Array<{
    id: AdminSectionId;
    name: string;
    items: string;
    status: "Published" | "Needs review";
    updatedAt: string;
  }> = [
    {
      id: "projects",
      name: "Projects",
      items: `${publishedProjects} published · ${draftProjects} draft`,
      status: publishedProjects > 0 ? "Published" : "Needs review",
      updatedAt: state.projects[0]?.updatedAt ?? lastUpdateIso,
    },
    {
      id: "experience",
      name: "Experience",
      items: `${state.experience.length} timeline entries`,
      status: state.experience.length > 0 ? "Published" : "Needs review",
      updatedAt: state.experience[0]?.updatedAt ?? lastUpdateIso,
    },
    {
      id: "services",
      name: "Services",
      items: `${visibleServices} of ${state.services.length} visible`,
      status: visibleServices > 0 ? "Published" : "Needs review",
      updatedAt: state.services[0]?.updatedAt ?? lastUpdateIso,
    },
    {
      id: "testimonials",
      name: "Testimonials",
      items: `${state.testimonials.filter((t) => t.visible).length} of ${state.testimonials.length} visible`,
      status: state.testimonials.length > 0 ? "Published" : "Needs review",
      updatedAt: state.testimonials[0]?.updatedAt ?? lastUpdateIso,
    },
    {
      id: "navigation",
      name: "Navigation & Footer",
      items: `${state.navigation.headerLinks.length} header · ${state.navigation.footerLinks.length} footer`,
      status: state.navigation.headerLinks.length > 0 ? "Published" : "Needs review",
      updatedAt: state.navigation.updatedAt,
    },
    {
      id: "media",
      name: "Media Library",
      items: `${state.media.length} assets indexed`,
      status: state.media.length > 0 ? "Published" : "Needs review",
      updatedAt: state.media[0]?.uploadedAt ?? lastUpdateIso,
    },
  ];

  const quickActions: Array<{
    label: string;
    desc: string;
    icon: typeof Plus;
    onClick: () => void;
  }> = [
    {
      label: "Manage Projects",
      desc: "Add, edit, or publish portfolio items",
      icon: FolderKanban,
      onClick: () => setActiveSection("projects"),
    },
    {
      label: "Manage Services",
      desc: "Update marquee heading & service pills",
      icon: Layers,
      onClick: () => setActiveSection("services"),
    },
    {
      label: "Testimonials",
      desc: "Edit quotes, ratings & portraits",
      icon: MessageSquareQuote,
      onClick: () => setActiveSection("testimonials"),
    },
    {
      label: "Media Library",
      desc: "Browse assets & edit alt text",
      icon: ImageIcon,
      onClick: () => setActiveSection("media"),
    },
  ];

  return (
    <div className="cms-stack" style={{ gap: 22 }}>
      <div className="cms-page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="cms-page-title">Overview</h1>
          <p className="cms-page-desc">
            Manage every section of <strong>{state.settings.siteName}</strong> from one calm workspace.
          </p>
        </div>
        <div className="cms-page-actions">
          <button
            type="button"
            className="cms-btn cms-btn-secondary"
            onClick={() => setPreviewOpen(true)}
          >
            Preview Website
            <ArrowUpRight size={14} />
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-primary"
            onClick={() => setActiveSection("projects")}
          >
            <Plus size={14} />
            New Project
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="cms-grid cms-grid-4">
        <div className="cms-metric">
          <div className="cms-metric-label">
            <span>Website Sections</span>
            <Layers size={15} />
          </div>
          <div className="cms-metric-value">{totalSections}</div>
          <div className="cms-metric-foot">{completedCount} configured & active</div>
        </div>

        <div className="cms-metric">
          <div className="cms-metric-label">
            <span>Published Projects</span>
            <FolderKanban size={15} />
          </div>
          <div className="cms-metric-value">
            {publishedProjects}
            <span style={{ fontSize: 15, fontWeight: 500, color: "var(--cms-text-muted)" }}>
              {" "}
              / {state.projects.length}
            </span>
          </div>
          <div className="cms-metric-foot">{draftProjects} draft awaiting review</div>
        </div>

        <div className="cms-metric">
          <div className="cms-metric-label">
            <span>Content Completion</span>
            <FileEdit size={15} />
          </div>
          <div className="cms-metric-value">{completionPercent}%</div>
          <div className="cms-progress">
            <div className="cms-progress-fill" style={{ width: `${completionPercent}%` }} />
          </div>
        </div>

        <div className="cms-metric">
          <div className="cms-metric-label">
            <span>Last Content Update</span>
            <Clock size={15} />
          </div>
          <div className="cms-metric-value" style={{ fontSize: 22 }}>
            {formatRelativeTime(lastUpdateIso)}
          </div>
          <div className="cms-metric-foot">
            {state.media.length} media assets indexed
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="cms-grid cms-grid-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              className="cms-card"
              style={{
                padding: 16,
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                transition: "border-color 0.14s ease, transform 0.14s ease",
              }}
              onClick={action.onClick}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "var(--cms-brand-soft)",
                  color: "var(--cms-brand)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={16} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--cms-text)" }}>
                  {action.label}
                </div>
                <div style={{ fontSize: 12, color: "var(--cms-text-muted)", marginTop: 2 }}>
                  {action.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recently Modified Sections + Activity */}
      <div className="cms-split">
        <div className="cms-card">
          <div className="cms-card-header">
            <div>
              <h2 className="cms-card-title">Recently Modified Sections</h2>
              <p className="cms-card-subtitle">Click any section to open its editor</p>
            </div>
          </div>
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Content</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {sectionTable.map((row) => (
                  <tr
                    key={row.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => setActiveSection(row.id)}
                  >
                    <td style={{ fontWeight: 550 }}>{row.name}</td>
                    <td style={{ color: "var(--cms-text-secondary)" }}>{row.items}</td>
                    <td>
                      <span
                        className={`cms-badge ${
                          row.status === "Published"
                            ? "cms-badge-success"
                            : "cms-badge-warning"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td style={{ color: "var(--cms-text-muted)", whiteSpace: "nowrap" }}>
                      {formatRelativeTime(row.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <div>
              <h2 className="cms-card-title">Recent Activity</h2>
              <p className="cms-card-subtitle">Latest edits across your CMS</p>
            </div>
          </div>
          <div className="cms-card-body" style={{ padding: "8px 20px" }}>
            {state.activity.slice(0, 7).map((entry, idx) => (
              <div
                key={entry.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "11px 0",
                  borderBottom: idx === Math.min(state.activity.length, 7) - 1 ? 0 : "1px solid var(--cms-border)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--cms-text)" }}>
                    {entry.action}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--cms-text-muted)" }}>
                    {entry.target}
                  </div>
                </div>
                <span style={{ fontSize: 11.5, color: "var(--cms-text-muted)", whiteSpace: "nowrap" }}>
                  {formatRelativeTime(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
