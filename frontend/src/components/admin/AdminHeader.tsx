"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  ExternalLink,
  Eye,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { useAuth } from "@/api/contexts";
import { useCms } from "@/lib/cms";
import type { AdminSectionId } from "@/types/cms";
import { formatRelativeTime } from "./AdminPrimitives";
import { SECTION_LABELS } from "./AdminSidebar";

const SEARCH_ITEMS: Array<{ id: AdminSectionId; label: string; keywords: string }> = [
  { id: "overview", label: "Overview", keywords: "dashboard home stats summary" },
  { id: "projects", label: "Projects", keywords: "portfolio works cards gallery" },
  { id: "blogs", label: "Blog Management", keywords: "articles posts journal editor" },
  { id: "queue", label: "Content Queue", keywords: "draft queue import csv excel bulk publish" },
  { id: "live", label: "Live Content", keywords: "published live articles blog" },
  { id: "experience", label: "Experience", keywords: "jobs work history education certificates" },
  { id: "services", label: "Services", keywords: "offerings features tags marquee" },
  { id: "testimonials", label: "Testimonials / Clients", keywords: "reviews quotes rating" },
  { id: "media", label: "Media Library", keywords: "images uploads imagekit gallery alt text" },
  { id: "ai-overview", label: "AI Overview", keywords: "ai rag intelligence assistant overview" },
  { id: "ai-knowledge", label: "Knowledge Sources", keywords: "rag knowledge vectors index faq sync" },
  { id: "ai-documents", label: "Documents", keywords: "pdf docx txt markdown upload chunks" },
  { id: "ai-processing", label: "Processing Center", keywords: "jobs queue embedding failed retry pipeline" },
  { id: "ai-playground", label: "AI Playground", keywords: "test chat sandbox prompt retrieval hindi hinglish" },
  { id: "ai-conversations", label: "Conversations", keywords: "chat history questions unanswered feedback" },
  { id: "ai-analytics", label: "Analytics & Feedback", keywords: "tokens cost usage metrics language" },
  { id: "ai-settings", label: "AI Configuration", keywords: "llm model embeddings temperature system prompt" },
];

export function AdminHeader({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const {
    state,
    activeSection,
    setActiveSection,
    setPreviewOpen,
    theme,
    toggleTheme,
    notify,
  } = useCms();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredSections = SEARCH_ITEMS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q)
    );
  });

  const displayName = user?.name || "Rishi Srivastav";
  const displayEmail = user?.email || state.contact.email;

  return (
    <>
      <header className="cms-header">
        <div className="cms-header-left">
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-icon cms-mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <div className="cms-breadcrumbs">
            <span>Admin</span>
            <ChevronRight size={14} />
            <strong>{SECTION_LABELS[activeSection]}</strong>
          </div>
        </div>

        <div className="cms-header-right">
          <button
            type="button"
            className="cms-search-trigger"
            onClick={() => setSearchOpen(true)}
            aria-label="Search sections"
          >
            <Search size={14} />
            <span>Search CMS...</span>
            <kbd className="cms-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="cms-btn cms-btn-secondary cms-btn-sm"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>

          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-icon"
            onClick={toggleTheme}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {/* Notifications */}
          <div className="cms-menu-wrap">
            <button
              type="button"
              className="cms-btn cms-btn-ghost cms-btn-icon"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={16} />
            </button>
            {notifOpen ? (
              <div className="cms-dropdown">
                <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--cms-border)", fontSize: 12.5, fontWeight: 600 }}>
                  Recent Activity
                </div>
                <div style={{ maxHeight: 280, overflowY: "auto" }}>
                  {state.activity.slice(0, 5).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      style={{
                        width: "100%",
                        textAlign: "left",
                        background: "transparent",
                        border: 0,
                        borderBottom: "1px solid var(--cms-border)",
                        padding: "10px 14px",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        setActiveSection(entry.section);
                        setNotifOpen(false);
                      }}
                    >
                      <div style={{ fontSize: 12.5, color: "var(--cms-text)", fontWeight: 500 }}>
                        {entry.action}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--cms-text-muted)", marginTop: 2 }}>
                        {entry.target} · {formatRelativeTime(entry.timestamp)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Profile */}
          <div className="cms-menu-wrap">
            <button
              type="button"
              className="cms-btn cms-btn-ghost"
              style={{ padding: "0 6px", gap: 8 }}
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label="Admin profile menu"
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "var(--cms-accent)",
                  color: "var(--cms-accent-fg)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 12,
                  fontWeight: 650,
                }}
              >
                {displayName.slice(0, 1).toUpperCase()}
              </span>
            </button>
            {profileOpen ? (
              <div className="cms-dropdown" style={{ minWidth: 220 }}>
                <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--cms-border)" }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</div>
                  <div style={{ fontSize: 11.5, color: "var(--cms-text-muted)" }}>{displayEmail}</div>
                  <span className="cms-badge cms-badge-info" style={{ marginTop: 6 }}>
                    {user?.role || "ADMIN"}
                  </span>
                </div>
                <div style={{ padding: 6 }}>
                  <a href="/" target="_blank" rel="noreferrer" className="cms-nav-item">
                    <ExternalLink size={14} /> View Public Site
                  </a>
                  <button
                    type="button"
                    className="cms-nav-item"
                    style={{ color: "var(--cms-danger)" }}
                    onClick={async () => {
                      setProfileOpen(false);
                      await logout();
                      notify("Signed out", "Session cleared cleanly.", "info");
                      router.replace("/");
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Command Search Modal */}
      {searchOpen ? (
        <div
          className="cms-overlay is-center"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="cms-modal" style={{ width: "min(520px, 100%)" }}>
            <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--cms-border)", display: "flex", alignItems: "center", gap: 10 }}>
              <Search size={16} style={{ color: "var(--cms-text-muted)" }} />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section (e.g. projects, queue, media)..."
                style={{
                  flex: 1,
                  border: 0,
                  outline: 0,
                  background: "transparent",
                  color: "var(--cms-text)",
                  fontSize: 14,
                }}
              />
              <kbd className="cms-kbd">Esc</kbd>
            </div>
            <div style={{ maxHeight: 340, overflowY: "auto", padding: 8 }}>
              {filteredSections.length === 0 ? (
                <div style={{ padding: 24, textAlign: "center", color: "var(--cms-text-muted)", fontSize: 13 }}>
                  No matching sections found.
                </div>
              ) : (
                filteredSections.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`cms-nav-item ${activeSection === item.id ? "is-active" : ""}`}
                    onClick={() => {
                      setActiveSection(item.id);
                      setSearchOpen(false);
                      setQuery("");
                    }}
                  >
                    <span>{item.label}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
