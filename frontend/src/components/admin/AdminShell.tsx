"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useCms } from "@/lib/cms";
import { AboutEditor } from "./AboutEditor";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { ArchiveManager } from "./ArchiveManager";
import { BlogsManager } from "./blog/BlogsManager";
import { LiveContentManager } from "./queue/LiveContentManager";
import { QueueManager } from "./queue/QueueManager";
import { ContactEditor } from "./ContactEditor";
import { ExperienceManager } from "./ExperienceManager";
import { FormLeadsManager } from "./FormLeadsManager";
import { HeroEditor } from "./HeroEditor";
import { MediaLibrary } from "./MediaLibrary";
import { NavigationEditor } from "./NavigationEditor";
import { OverviewView } from "./OverviewView";
import { PreviewModal } from "./PreviewModal";
import { ProjectsManager } from "./ProjectsManager";
import { SeoManager } from "./SeoManager";
import { ServicesManager } from "./ServicesManager";
import { SettingsView } from "./SettingsView";
import { SkillsManager } from "./SkillsManager";
import { StatsManager } from "./StatsManager";
import { TestimonialsManager } from "./TestimonialsManager";
import {
  AiAnalyticsView,
  AiConfigurationView,
  AiLeadsView,
  AiOverviewView,
  AiPlaygroundView,
  ConversationsManager,
  DocumentsManager,
  KnowledgeSourcesManager,
  ProcessingCenterView,
} from "./ai";
import "./admin.css";

function ActiveSectionView() {
  const { activeSection } = useCms();

  switch (activeSection) {
    case "hero":
      return <HeroEditor />;
    case "about":
      return <AboutEditor />;
    case "projects":
      return <ProjectsManager />;
    case "blogs":
      return <BlogsManager />;
    case "queue":
      return <QueueManager />;
    case "live":
      return <LiveContentManager />;
    case "experience":
      return <ExperienceManager />;
    case "services":
      return <ServicesManager />;
    case "skills":
      return <SkillsManager />;
    case "statistics":
      return <StatsManager />;
    case "testimonials":
      return <TestimonialsManager />;
    case "archive":
      return <ArchiveManager />;
    case "contact":
      return <ContactEditor />;
    case "leads":
      return <FormLeadsManager />;
    case "seo":
      return <SeoManager />;
    case "media":
      return <MediaLibrary />;
    case "navigation":
      return <NavigationEditor />;
    case "settings":
      return <SettingsView />;
    case "ai-overview":
      return <AiOverviewView />;
    case "ai-knowledge":
      return <KnowledgeSourcesManager />;
    case "ai-documents":
      return <DocumentsManager />;
    case "ai-processing":
      return <ProcessingCenterView />;
    case "ai-playground":
      return <AiPlaygroundView />;
    case "ai-conversations":
      return <ConversationsManager />;
    case "ai-leads":
      return <AiLeadsView />;
    case "ai-analytics":
      return <AiAnalyticsView />;
    case "ai-settings":
      return <AiConfigurationView />;
    case "overview":
    default:
      return <OverviewView />;
  }
}

export function AdminShell({ children }: { children?: ReactNode }) {
  const { theme, toasts, dismissToast } = useCms();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="cms-root" data-cms-theme={theme}>
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="cms-main">
        <AdminHeader onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="cms-content">
          {children ?? <ActiveSectionView />}
        </main>
      </div>

      <PreviewModal />

      {/* Toast Notifications */}
      <div className="cms-toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`cms-toast ${
              toast.variant === "error"
                ? "is-error"
                : toast.variant === "info"
                  ? "is-info"
                  : ""
            }`}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--cms-text)" }}>
                {toast.title}
              </div>
              {toast.description ? (
                <div style={{ fontSize: 12, color: "var(--cms-text-secondary)", marginTop: 2 }}>
                  {toast.description}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon cms-btn-sm"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
