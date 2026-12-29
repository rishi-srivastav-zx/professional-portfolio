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

const PATH = "/acceptable-use-policy";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Acceptable Use Policy — ${PROFILE.fullName}`,
  description:
    "Rules prohibiting misuse, unauthorized access, spam, automated scraping, and intellectual property violations on rishicodeworks.vercel.app.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Acceptable Use Policy — ${PROFILE.fullName}`,
    description:
      "Clear rules for responsible and lawful use of this portfolio website, contact forms, and AI assistant.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Acceptable Use Policy — ${PROFILE.fullName}`,
    description:
      "Clear rules for responsible and lawful use of this portfolio website, contact forms, and AI assistant.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "prohibited-misuse", label: "1. Prohibited Misuse" },
  { id: "unauthorized-access", label: "2. Unauthorized Access" },
  { id: "spam-abuse", label: "3. Spam & Form/Chat Abuse" },
  { id: "malicious-activity", label: "4. Malicious Activity" },
  { id: "ip-respect", label: "5. Intellectual Property" },
  { id: "enforcement", label: "6. Enforcement" },
  { id: "report", label: "7. Reporting Abuse" },
];

export default function AcceptableUsePolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Acceptable Use Policy", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Acceptable Use Policy — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Acceptable Use Policy"
      lead="To keep this website fast, safe, and reliable for every visitor, all users must comply with the rules below when browsing pages, submitting inquiries, or interacting with the AI assistant."
      breadcrumbLabel="Acceptable Use Policy"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <section id="prohibited-misuse">
        <h2>1. Prohibited Website Misuse</h2>
        <p>You agree not to use this website to:</p>
        <ul>
          <li>Violate any applicable local, national, or international law.</li>
          <li>Impersonate {PROFILE.fullName}, a client, or any other person or organization.</li>
          <li>Interfere with normal site operation, hosting infrastructure, or availability.</li>
        </ul>
      </section>

      <section id="unauthorized-access">
        <h2>2. Unauthorized Access</h2>
        <p>
          You must not attempt to access private routes, administrative
          dashboards, protected API endpoints, databases, or accounts without
          explicit authorization. Automated vulnerability scanning, credential
          stuffing, brute-force logins, and bypassing rate limits or CSRF checks
          are strictly prohibited.
        </p>
      </section>

      <section id="spam-abuse">
        <h2>3. Spam &amp; Abusive Submissions</h2>
        <ul>
          <li>Do not submit unsolicited bulk advertisements, phishing links, or repetitive spam through the contact form.</li>
          <li>Do not attempt prompt injection, abusive language, or excessive automated requests against the AI portfolio assistant.</li>
          <li>Do not submit false contact details belonging to third parties without consent.</li>
        </ul>
      </section>

      <section id="malicious-activity">
        <h2>4. Malicious Activity</h2>
        <p>
          Uploading, transmitting, or attempting to inject malware, scripts,
          denial-of-service traffic, or harmful payloads through any form, query
          parameter, or API request is strictly forbidden.
        </p>
      </section>

      <section id="ip-respect">
        <h2>5. Intellectual Property Violations</h2>
        <p>
          Do not copy, mirror, scrape at scale, or claim ownership over original
          articles, project assets, design layouts, or branding displayed on this
          website without prior written permission.
        </p>
      </section>

      <section id="enforcement">
        <h2>6. Enforcement</h2>
        <p>
          Violations may result in rate limiting, IP blocking, deletion of
          abusive submissions, or reporting to relevant hosting/service providers
          where appropriate. See also our{" "}
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </p>
      </section>

      <section id="report">
        <h2>7. Reporting Security Issues or Abuse</h2>
        <p>
          If you discover a security vulnerability or abusive activity affecting
          this website, please report it responsibly to{" "}
          <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>.
        </p>
      </section>
    </LegalPageShell>
  );
}
