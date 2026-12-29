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

const PATH = "/privacy-policy";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Privacy Policy — ${PROFILE.fullName}`,
  description:
    "How rishicodeworks.vercel.app collects, stores, secures, and uses contact form submissions, AI assistant chats, and essential cookies.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Privacy Policy — ${PROFILE.fullName}`,
    description:
      "Transparent privacy details for contact inquiries, AI assistant conversations, third-party infrastructure, and your data rights.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Privacy Policy — ${PROFILE.fullName}`,
    description:
      "Transparent privacy details for contact inquiries, AI assistant conversations, third-party infrastructure, and your data rights.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "information-collected", label: "1. Information Collected" },
  { id: "purpose", label: "2. Purpose of Collection" },
  { id: "storage-processing", label: "3. Data Storage & Processing" },
  { id: "third-party-services", label: "4. Third-Party Services" },
  { id: "cookies-analytics", label: "5. Cookies & Analytics" },
  { id: "retention", label: "6. Data Retention" },
  { id: "security", label: "7. Security Practices" },
  { id: "your-rights", label: "8. Your Rights & Deletion" },
  { id: "contact", label: "9. Privacy Contact" },
];

export default function PrivacyPolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Privacy Policy — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Privacy Policy"
      lead="This Privacy Policy explains what information is collected when you visit rishicodeworks.vercel.app, submit a contact inquiry, or chat with the AI portfolio assistant, based on the actual systems running on this website."
      breadcrumbLabel="Privacy Policy"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <div className="lgl-notice">
        <strong>Note:</strong> This policy describes actual website data flows and
        is provided for transparency. It does not constitute formal legal advice
        or claim certification under any specific regulatory audit.
      </div>

      <section id="information-collected">
        <h2>1. Information We Collect</h2>
        <h3>Contact Form Submissions</h3>
        <p>
          When you submit the contact form, we collect your <strong>name</strong>,{" "}
          <strong>email address</strong>, and <strong>message content</strong>.
        </p>
        <h3>AI Portfolio Assistant (Optional)</h3>
        <p>
          If you choose to use the portfolio AI chat widget, we store your chat
          messages, an anonymous browser-generated session ID, optional thumbs-up
          or thumbs-down message feedback, and—only if you explicitly submit it
          with consent—your <strong>name</strong> and{" "}
          <strong>phone number</strong> for follow-up.
        </p>
        <h3>Technical &amp; Server Logs</h3>
        <p>
          Standard HTTP request metadata (such as IP address for rate limiting,
          request path, and timestamp) may be processed temporarily by hosting
          infrastructure and API rate limiters to prevent abuse.
        </p>
      </section>

      <section id="purpose">
        <h2>2. Purpose of Collecting Information</h2>
        <ul>
          <li>Responding to project inquiries, job opportunities, and general messages.</li>
          <li>Answering visitor questions about portfolio work through the AI assistant.</li>
          <li>Protecting forms, APIs, and admin endpoints from spam, abuse, and automated attacks.</li>
          <li>Improving the accuracy and reliability of portfolio content and assistant answers.</li>
        </ul>
        <p>
          We do <strong>not</strong> sell, rent, or trade your personal
          information to third parties.
        </p>
      </section>

      <section id="storage-processing">
        <h2>3. Data Storage &amp; Processing</h2>
        <p>
          Contact messages and AI chat records are stored in a managed PostgreSQL
          database over encrypted SSL connections. Only the site administrator can
          access submitted contact inquiries and leads through an authenticated,
          role-protected admin interface.
        </p>
      </section>

      <section id="third-party-services">
        <h2>4. Third-Party Services Actually Used</h2>
        <p>
          This application relies on the following third-party infrastructure and
          API providers:
        </p>
        <div className="lgl-table-wrap">
          <table className="lgl-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Vercel</strong></td>
                <td>Website hosting, edge routing, and serverless runtime execution.</td>
              </tr>
              <tr>
                <td><strong>Aiven (PostgreSQL)</strong></td>
                <td>Managed database hosting for contact messages, CMS content, and AI chat history.</td>
              </tr>
              <tr>
                <td><strong>Google Gemini API</strong></td>
                <td>Processes AI assistant queries and embeddings when you use the chat widget.</td>
              </tr>
              <tr>
                <td><strong>ImageKit</strong></td>
                <td>Cloud media storage and optimized image delivery for uploaded portfolio assets.</td>
              </tr>
              <tr>
                <td><strong>Google Fonts</strong></td>
                <td>Delivers typography (Instrument Sans and Phudu) for page rendering.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Each provider processes data under its own privacy terms and security
          controls. Do not submit sensitive passwords, payment card details, or
          confidential legal documents through the contact form or AI chat widget.
        </p>
      </section>

      <section id="cookies-analytics">
        <h2>5. Cookies &amp; Analytics</h2>
        <p>
          This site uses strictly essential cookies for administrator
          authentication and CSRF protection only. We do not currently run
          advertising trackers or third-party marketing pixels. For full details,
          review our <Link href="/cookie-policy">Cookie Policy</Link>.
        </p>
      </section>

      <section id="retention">
        <h2>6. Data Retention</h2>
        <p>
          Contact inquiries and optional AI lead records are retained only as long
          as needed to respond to your request, maintain basic communication
          history, or fulfill legitimate administrative purposes—or until you
          request deletion. You may also delete your active AI chat conversation
          directly inside the chat widget.
        </p>
      </section>

      <section id="security">
        <h2>7. Security Practices</h2>
        <ul>
          <li>HTTPS/TLS encryption in transit and SSL-secured database connections.</li>
          <li>HTTP security headers (Helmet), strict CORS origin allowlists, and API rate limiting.</li>
          <li>HTTP-only, Secure (in production) session cookies with double-submit CSRF verification for admin actions.</li>
          <li>Hashed passwords (bcrypt) and HS256 JWT validation for administrative access.</li>
        </ul>
      </section>

      <section id="your-rights">
        <h2>8. Your Rights &amp; Deletion Requests</h2>
        <p>
          Depending on your jurisdiction, you may request access to, correction
          of, or deletion of personal information you submitted through the
          contact form or AI assistant. Simply send an email describing your
          request (and the email address or phone number used) so we can locate
          and remove your record promptly.
        </p>
      </section>

      <section id="contact">
        <h2>9. Privacy Contact</h2>
        <ul>
          <li>
            <strong>Contact:</strong> {PROFILE.fullName}
          </li>
          <li>
            <strong>Location:</strong> {PROFILE.contact.location}
          </li>
          <li>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>
          </li>
        </ul>
      </section>
    </LegalPageShell>
  );
}
