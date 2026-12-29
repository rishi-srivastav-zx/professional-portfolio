import Link from "next/link";
import type { ReactNode } from "react";
import {
  Overlays,
  MagicCursor,
  ToastContainer,
  BackToTop,
} from "@/components/shared";
import {
  Header,
  MobileOffcanvas,
  FooterSection,
} from "@/components/layout";
import "./legal.css";

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  lead: string;
  breadcrumbLabel: string;
  lastUpdated?: string;
  toc?: LegalTocItem[];
  jsonLd?: Record<string, unknown>;
  children: ReactNode;
}

export function LegalPageShell({
  eyebrow,
  title,
  lead,
  breadcrumbLabel,
  lastUpdated,
  toc,
  jsonLd,
  children,
}: LegalPageShellProps) {
  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <Overlays />
      <MagicCursor />
      <ToastContainer />
      <BackToTop />
      <MobileOffcanvas />
      <Header />
      <main className="lgl-page">
        <header className="lgl-hero">
          <div className="container tw-container-1800-px">
            <nav className="lgl-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>{breadcrumbLabel}</span>
            </nav>
            <p className="lgl-eyebrow">{eyebrow}</p>
            <h1 className="lgl-title">{title}</h1>
            <p className="lgl-lead">{lead}</p>
            {lastUpdated ? (
              <div className="lgl-meta">
                <span>Last updated: {lastUpdated}</span>
                <span>Applies to: rishicodeworks.vercel.app</span>
              </div>
            ) : null}
          </div>
        </header>

        <div className="lgl-body">
          <div className="container tw-container-1800-px">
            {toc && toc.length > 0 ? (
              <div className="lgl-layout">
                <aside className="lgl-toc" aria-label="On this page">
                  <p className="lgl-toc-label">Contents</p>
                  <ul className="lgl-toc-list">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`}>{item.label}</a>
                      </li>
                    ))}
                  </ul>
                </aside>
                <div className="lgl-prose">{children}</div>
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </main>
      <FooterSection />
    </>
  );
}
