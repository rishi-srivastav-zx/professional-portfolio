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

const PATH = "/cookie-policy";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Cookie Policy — ${PROFILE.fullName}`,
  description:
    "Details on strictly essential authentication and CSRF cookies used by rishicodeworks.vercel.app, plus browser cookie management instructions.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Cookie Policy — ${PROFILE.fullName}`,
    description:
      "Transparency on essential session cookies, local browser storage, and absence of advertising trackers.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Cookie Policy — ${PROFILE.fullName}`,
    description:
      "Transparency on essential session cookies, local browser storage, and absence of advertising trackers.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "what-are-cookies", label: "1. What Are Cookies?" },
  { id: "essential-cookies", label: "2. Essential & Session Cookies" },
  { id: "browser-storage", label: "3. Local Browser Storage" },
  { id: "analytics", label: "4. Analytics & Advertising" },
  { id: "third-party", label: "5. Third-Party Services" },
  { id: "manage", label: "6. Managing Cookies" },
  { id: "contact", label: "7. Contact" },
];

export default function CookiePolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Cookie Policy", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Cookie Policy — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Cookie Policy"
      lead="This Cookie Policy describes the strictly essential cookies and browser storage used on this website. Regular visitors browsing public pages are not tracked by advertising cookies."
      breadcrumbLabel="Cookie Policy"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <section id="what-are-cookies">
        <h2>1. What Are Cookies?</h2>
        <p>
          Cookies are small text files stored in your browser by a website to
          remember session state or security tokens. Local storage serves a
          similar purpose strictly inside your browser tab/origin.
        </p>
      </section>

      <section id="essential-cookies">
        <h2>2. Essential &amp; Authentication Cookies</h2>
        <p>
          The following cookies are set only for security and administrator
          login sessions:
        </p>
        <div className="lgl-table-wrap">
          <table className="lgl-table">
            <thead>
              <tr>
                <th>Cookie Name</th>
                <th>Type</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>access_token</code></td>
                <td>Essential (HTTP-only)</td>
                <td>Maintains an authenticated administrator session securely; inaccessible to client-side JavaScript.</td>
              </tr>
              <tr>
                <td><code>csrf_token</code></td>
                <td>Essential (Security)</td>
                <td>Double-submit CSRF protection token checked on state-changing authenticated requests.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          In production, these cookies are configured with the{" "}
          <code>Secure</code> flag (HTTPS only) and <code>SameSite</code>{" "}
          restrictions.
        </p>
      </section>

      <section id="browser-storage">
        <h2>3. Local Browser Storage</h2>
        <p>
          If you interact with the portfolio AI assistant widget, your browser
          may store an anonymous session identifier and active conversation ID in
          local storage so your chat history remains visible while navigating
          between pages. Clearing site data removes these immediately.
        </p>
      </section>

      <section id="analytics">
        <h2>4. Analytics &amp; Advertising Cookies</h2>
        <p>
          This website does <strong>not</strong> currently load Google Analytics,
          advertising pixels, or cross-site behavioral tracking cookies. If
          privacy-conscious analytics are added in the future, this policy will
          be updated before activation.
        </p>
      </section>

      <section id="third-party">
        <h2>5. Third-Party Cookies</h2>
        <p>
          Third-party resources (such as Google Fonts or external links you choose
          to visit like LinkedIn) operate under their own respective privacy and
          cookie policies.
        </p>
      </section>

      <section id="manage">
        <h2>6. Managing Cookies</h2>
        <p>
          You can view, block, or delete cookies at any time through your browser
          settings. Disabling essential cookies will prevent administrator login
          and CSRF-protected actions, though public portfolio pages remain fully
          accessible.
        </p>
      </section>

      <section id="contact">
        <h2>7. Contact</h2>
        <p>
          For questions about this Cookie Policy or our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>, email{" "}
          <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>.
        </p>
      </section>
    </LegalPageShell>
  );
}
