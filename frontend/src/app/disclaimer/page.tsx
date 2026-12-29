import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import {
  DEFAULT_OG_IMAGE,
  PROFILE,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  buildBreadcrumbSchema,
} from "@/lib";

const PATH = "/disclaimer";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Disclaimer — ${PROFILE.fullName}`,
  description:
    "General information disclaimer covering portfolio demonstrations, external links, AI assistant responses, third-party services, and business outcomes.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Disclaimer — ${PROFILE.fullName}`,
    description:
      "Important disclaimers for portfolio content, project demos, AI responses, and external links.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Disclaimer — ${PROFILE.fullName}`,
    description:
      "Important disclaimers for portfolio content, project demos, AI responses, and external links.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "general-info", label: "1. General Information" },
  { id: "project-demos", label: "2. Project Demonstrations" },
  { id: "ai-assistant", label: "3. AI Assistant Responses" },
  { id: "external-links", label: "4. External Website Links" },
  { id: "third-party-tools", label: "5. Third-Party Tools & Services" },
  { id: "no-guarantees", label: "6. No Guarantee of Outcomes" },
  { id: "contact", label: "7. Contact" },
];

export default function DisclaimerPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Disclaimer", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Disclaimer — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Disclaimer"
      lead="Please read this disclaimer carefully before relying on any technical articles, portfolio project summaries, or AI-generated responses published on this website."
      breadcrumbLabel="Disclaimer"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <section id="general-info">
        <h2>1. General Website Information</h2>
        <p>
          All content published on this website—including blog articles, code
          snippets, architectural notes, and service summaries—is provided in good
          faith for general informational and educational purposes only. It does
          not constitute legal, financial, security audit, or binding professional
          advice.
        </p>
      </section>

      <section id="project-demos">
        <h2>2. Portfolio Project Demonstrations</h2>
        <p>
          Projects showcased on the <Link href="/projects">Projects</Link> page
          and homepage may include representative architectures, sanitized
          screenshots, or simplified demos to illustrate engineering capabilities
          without exposing proprietary client code or confidential data.
        </p>
      </section>

      <section id="ai-assistant">
        <h2>3. AI Assistant Responses</h2>
        <p>
          The interactive portfolio assistant is powered by an AI language model
          grounded in published portfolio information. While designed to stay
          accurate, automated responses may occasionally contain omissions or
          imperfections. Always confirm project availability, pricing, timelines,
          and technical commitments directly via{" "}
          <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>.
        </p>
      </section>

      <section id="external-links">
        <h2>4. External Website Links</h2>
        <p>
          This website may link to external resources (such as LinkedIn, GitHub,
          documentation sites, or live project demos). We do not control the
          content, availability, security, or privacy practices of external
          websites and assume no responsibility for them.
        </p>
      </section>

      <section id="third-party-tools">
        <h2>5. Third-Party Tools &amp; Trademarks</h2>
        <p>
          Names of frameworks, libraries, and services mentioned across this
          website (such as React, Next.js, Node.js, TypeScript, PostgreSQL,
          MongoDB, Docker, and Vercel) are the trademarks of their respective
          owners and are used purely to describe technical skills and project
          stacks. No endorsement or official partnership is implied unless
          explicitly stated.
        </p>
      </section>

      <section id="no-guarantees">
        <h2>6. No Guarantee of Specific Business Outcomes</h2>
        <p>
          While services follow modern engineering, accessibility, performance,
          and technical SEO best practices, no website or software engagement can
          guarantee specific search engine rankings, traffic volume, conversion
          rates, revenue, or business outcomes—as those depend on external market
          factors, competition, and search engine algorithms.
        </p>
      </section>

      <section id="contact">
        <h2>7. Contact</h2>
        <p>
          If you spot inaccurate information on this site or have questions about
          this disclaimer, please reach out via the{" "}
          <Link href="/contact">contact page</Link> or email{" "}
          <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>.
        </p>
      </section>
    </LegalPageShell>
  );
}
