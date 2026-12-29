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

const PATH = "/terms-and-conditions";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Terms & Conditions — ${PROFILE.fullName}`,
  description:
    "Terms and conditions governing website usage, software development engagements, intellectual property, project scope, and liability for Rishi Codeworks.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Terms & Conditions — ${PROFILE.fullName}`,
    description:
      "Website usage terms, project engagement principles, intellectual property, and limitations of liability.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms & Conditions — ${PROFILE.fullName}`,
    description:
      "Website usage terms, project engagement principles, intellectual property, and limitations of liability.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "website-usage", label: "1. Website Usage Terms" },
  { id: "services-engagement", label: "2. Services & Engagements" },
  { id: "client-responsibilities", label: "3. Client Responsibilities" },
  { id: "intellectual-property", label: "4. Intellectual Property" },
  { id: "payments-agreements", label: "5. Payments & Agreements" },
  { id: "timelines-scope", label: "6. Timelines & Scope Changes" },
  { id: "limitation-liability", label: "7. Limitation of Liability" },
  { id: "termination", label: "8. Termination" },
  { id: "governing-law", label: "9. Governing Law" },
  { id: "contact", label: "10. Contact Information" },
];

export default function TermsAndConditionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Terms & Conditions", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Terms & Conditions — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Terms & Conditions"
      lead="These terms govern your access to and use of this portfolio website and outline general principles for discussing web development services with Rishi Srivastav."
      breadcrumbLabel="Terms & Conditions"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <div className="lgl-notice">
        <strong>Important Notice:</strong> These website terms are distinct from a
        signed client service agreement. Specific deliverables, pricing, payment
        milestones, warranties, and ownership transfers for paid work are governed
        solely by a separate written contract signed by both parties. This page is
        provided for general informational clarity and does not constitute formal
        legal advice.
      </div>

      <section id="website-usage">
        <h2>1. Website Usage Terms</h2>
        <p>
          By accessing or browsing this website, you agree to use it only for
          lawful purposes and in accordance with these Terms and our{" "}
          <Link href="/acceptable-use-policy">Acceptable Use Policy</Link>.
        </p>
        <p>
          Information on this website—including project summaries, articles,
          service descriptions, and interactive AI assistant responses—is provided
          for portfolio and informational purposes only and may be updated or
          removed at any time without prior notice.
        </p>
      </section>

      <section id="services-engagement">
        <h2>2. Services &amp; Project Engagements</h2>
        <p>
          Submitting an inquiry via the <Link href="/contact">contact page</Link>,
          footer form, email, or AI assistant does not create a binding service
          contract or client-developer relationship. A project engagement begins
          only when both parties agree in writing on scope, timeline, deliverables,
          and commercial terms.
        </p>
      </section>

      <section id="client-responsibilities">
        <h2>3. Client Responsibilities</h2>
        <ul>
          <li>Providing accurate project requirements, content, brand assets, and timely feedback.</li>
          <li>Ensuring you hold valid licenses or rights for all text, images, fonts, or media supplied for a project.</li>
          <li>Maintaining appropriate backups and access credentials for third-party hosting, domain, or cloud accounts under your ownership.</li>
          <li>Reviewing and testing delivered builds promptly during agreed review windows.</li>
        </ul>
      </section>

      <section id="intellectual-property">
        <h2>4. Intellectual Property &amp; Ownership</h2>
        <p>
          All original text, layout code, design elements, graphics, blog
          articles, and branding displayed on this website (including the Rishi
          Codeworks mark) remain the intellectual property of {PROFILE.fullName}{" "}
          unless explicitly credited otherwise. You may not copy, scrape,
          republish, or redistribute website content for commercial purposes
          without written permission.
        </p>
        <p>
          For client projects, intellectual property transfer rules (including
          source code ownership, open-source licenses, and portfolio display
          rights) are defined exclusively in the signed written project agreement,
          typically subject to full payment of agreed fees.
        </p>
      </section>

      <section id="payments-agreements">
        <h2>5. Payments &amp; Project Agreements</h2>
        <p>
          This website does not process online checkout payments or publish fixed
          binding pricing. All project fees, invoicing schedules, taxes (if
          applicable), and payment methods are quoted individually and documented
          in a written proposal or agreement. For cancellation and refund terms,
          see our <Link href="/refund-policy">Refund Policy</Link>.
        </p>
      </section>

      <section id="timelines-scope">
        <h2>6. Project Timelines &amp; Scope Changes</h2>
        <p>
          Estimated timelines shared during initial discussions are non-binding
          estimates. Confirmed delivery dates depend on timely receipt of client
          materials, approvals, and third-party dependencies. Changes or additions
          beyond the agreed scope may require an updated timeline and fee estimate
          approved in writing before work begins.
        </p>
      </section>

      <section id="limitation-liability">
        <h2>7. Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by applicable law, {PROFILE.fullName}{" "}
          shall not be liable for any indirect, incidental, special,
          consequential, or punitive damages, including loss of profits, data,
          revenue, or business opportunities, arising from your use of (or
          inability to use) this website, reliance on published articles, or
          interaction with external links and third-party tools.
        </p>
      </section>

      <section id="termination">
        <h2>8. Termination of Access &amp; Services</h2>
        <p>
          We reserve the right to restrict or block access to this website for any
          user who violates these Terms or the{" "}
          <Link href="/acceptable-use-policy">Acceptable Use Policy</Link>.
          Termination procedures for active client engagements are governed by the
          applicable written project agreement.
        </p>
      </section>

      <section id="governing-law">
        <h2>9. Governing Law &amp; Jurisdiction</h2>
        <p>
          These Terms are governed by the laws of India. Any dispute arising out
          of your use of this website shall be subject to the exclusive
          jurisdiction of the competent courts in{" "}
          <strong>Dehradun, Uttarakhand, India</strong>.
        </p>
      </section>

      <section id="contact">
        <h2>10. Contact Information</h2>
        <p>
          For questions regarding these Terms &amp; Conditions, please contact:
        </p>
        <ul>
          <li>
            <strong>Operator:</strong> {PROFILE.fullName} (Independent Software Engineer)
          </li>
          <li>
            <strong>Legal Entity / Registration:</strong> [Optional: Add registered business name or GSTIN if applicable]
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
