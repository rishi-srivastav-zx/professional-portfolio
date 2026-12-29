"use client";

import { useState, type ComponentType } from "react";
import {
  BarChart3,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Database,
  FileText,
  FileUp,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquareCode,
  MessageSquareQuote,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Workflow,
} from "lucide-react";
import { useCms } from "@/lib/cms";
import type { AdminSectionId } from "@/types/cms";

interface NavItemDef {
  id: AdminSectionId;
  label: string;
  icon: ComponentType<{ size?: number }>;
  badgeKey?: "projects" | "blogs" | "services" | "media";
}

interface NavGroupDef {
  id: string;
  label: string;
  collapsible?: boolean;
  items: NavItemDef[];
}

export const ADMIN_NAV_GROUPS: NavGroupDef[] = [
  {
    id: "main",
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
    ],
  },
  {
    id: "content",
    label: "Website Content",
    collapsible: true,
    items: [
      { id: "projects", label: "Projects", icon: FolderKanban, badgeKey: "projects" },
      { id: "blogs", label: "Blogs", icon: FileText, badgeKey: "blogs" },
      { id: "queue", label: "Content Queue", icon: Inbox },
      { id: "live", label: "Live Content", icon: Radio },
      { id: "experience", label: "Experience", icon: Briefcase },
      { id: "services", label: "Services", icon: Layers, badgeKey: "services" },
      { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
    ],
  },
  {
    id: "ai",
    label: "AI Intelligence",
    collapsible: true,
    items: [
      { id: "ai-overview", label: "AI Overview", icon: Sparkles },
      { id: "ai-knowledge", label: "Knowledge Sources", icon: Database },
      { id: "ai-documents", label: "Documents", icon: FileUp },
      { id: "ai-processing", label: "Processing Center", icon: Workflow },
      { id: "ai-playground", label: "AI Playground", icon: MessageSquareCode },
      { id: "ai-conversations", label: "Conversations", icon: MessagesSquare },
      { id: "ai-leads", label: "AI Leads", icon: UserCheck },
      { id: "ai-analytics", label: "Analytics & Feedback", icon: BarChart3 },
      { id: "ai-settings", label: "AI Configuration", icon: SlidersHorizontal },
    ],
  },
  {
    id: "platform",
    label: "Configuration",
    collapsible: true,
    items: [
      { id: "leads", label: "Form Leads", icon: Mail },
      { id: "media", label: "Media Library", icon: ImageIcon, badgeKey: "media" },
    ],
  },
];

export const SECTION_LABELS: Record<AdminSectionId, string> = {
  overview: "Overview",
  hero: "Hero Section",
  about: "About Section",
  projects: "Projects",
  blogs: "Blog Management",
  queue: "Content Queue",
  live: "Live Content",
  experience: "Experience",
  services: "Services",
  skills: "Skills & Technologies",
  statistics: "Statistics",
  testimonials: "Testimonials / Clients",
  archive: "Archive",
  contact: "Contact Information",
  leads: "Form Leads",
  seo: "SEO Manager",
  media: "Media Library",
  navigation: "Navigation & Footer",
  settings: "Settings",
  "ai-overview": "AI Overview",
  "ai-knowledge": "Knowledge Sources",
  "ai-documents": "Documents",
  "ai-processing": "Processing Center",
  "ai-playground": "AI Playground",
  "ai-conversations": "Conversations",
  "ai-leads": "AI Leads",
  "ai-analytics": "Analytics & Feedback",
  "ai-settings": "AI Configuration",
};

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { state, activeSection, setActiveSection } = useCms();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    main: true,
    content: true,
    ai: true,
    platform: true,
  });

  const getBadge = (key?: NavItemDef["badgeKey"]): number | undefined => {
    if (key === "projects") return state.projects.length;
    if (key === "blogs") return state.blogs.length;
    if (key === "services") return state.services.length;
    if (key === "media") return state.media.length;
    return undefined;
  };

  return (
    <>
      <div
        className={`cms-mobile-backdrop ${mobileOpen ? "is-open" : ""}`}
        onClick={onCloseMobile}
      />
      <aside
        className={`cms-sidebar ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-mobile-open" : ""}`}
      >
        <div className="cms-sidebar-brand">
          <div className="cms-brand-mark">
            <div className="cms-brand-logo">R</div>
            {!collapsed ? (
              <div className="cms-brand-text">
                <span className="cms-brand-title">Rishi Portfolio</span>
                <span className="cms-brand-sub">CMS Studio</span>
              </div>
            ) : null}
          </div>
          {!collapsed ? (
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
          ) : null}
        </div>

        <nav className="cms-sidebar-nav" aria-label="Admin Navigation">
          {ADMIN_NAV_GROUPS.map((group) => {
            const isOpen = openGroups[group.id] ?? true;
            return (
              <div key={group.id}>
                {!collapsed ? (
                  group.collapsible ? (
                    <button
                      type="button"
                      className="cms-nav-group-label"
                      onClick={() =>
                        setOpenGroups((prev) => ({ ...prev, [group.id]: !isOpen }))
                      }
                    >
                      <span>{group.label}</span>
                      {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    </button>
                  ) : (
                    <div className="cms-nav-group-label" style={{ cursor: "default" }}>
                      <span>{group.label}</span>
                    </div>
                  )
                ) : null}

                {isOpen || collapsed
                  ? group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeSection === item.id;
                      const badge = getBadge(item.badgeKey);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          title={collapsed ? item.label : undefined}
                          className={`cms-nav-item ${active ? "is-active" : ""} ${group.id === "ai" ? "is-ai" : ""} ${group.id === "content" && !collapsed ? "is-sub" : ""}`}
                          onClick={() => {
                            setActiveSection(item.id);
                            onCloseMobile();
                          }}
                        >
                          <Icon size={16} />
                          {!collapsed ? <span>{item.label}</span> : null}
                          {!collapsed && badge !== undefined ? (
                            <span className="cms-nav-count">{badge}</span>
                          ) : null}
                        </button>
                      );
                    })
                  : null}
              </div>
            );
          })}
        </nav>

        <div className="cms-sidebar-footer">
          {collapsed ? (
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon"
              style={{ width: "100%" }}
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={16} />
            </button>
          ) : (
            <div style={{ padding: "6px 8px", borderRadius: 8, background: "var(--cms-surface-subtle)", border: "1px solid var(--cms-border)", fontSize: 11.5, color: "var(--cms-text-muted)" }}>
              <div style={{ fontWeight: 600, color: "var(--cms-text)", marginBottom: 2 }}>
                Live Database Mode
              </div>
              Synced with PostgreSQL backend.
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
