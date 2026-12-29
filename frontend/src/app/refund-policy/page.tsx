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

const PATH = "/refund-policy";
const LAST_UPDATED = "December 29, 2026";

export const metadata: Metadata = {
  title: `Refund Policy — ${PROFILE.fullName}`,
  description:
    "How cancellations and refunds work for custom web development engagements arranged with Rishi Srivastav. No online checkout exists on this website.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Refund Policy — ${PROFILE.fullName}`,
    description:
      "Cancellations and refunds for custom software projects are governed by individual written agreements.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Refund Policy — ${PROFILE.fullName}`,
    description:
      "Cancellations and refunds for custom software projects are governed by individual written agreements.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "no-online-checkout", label: "1. No Online Payments" },
  { id: "written-agreement", label: "2. Governed by Written Agreement" },
  { id: "cancellations", label: "3. Project Cancellations" },
  { id: "third-party-costs", label: "4. Third-Party Costs" },
  { id: "disputes", label: "5. Questions & Billing Resolution" },
];

export default function RefundPolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Refund Policy", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Refund Policy — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Legal & Policies"
      title="Refund Policy"
      lead="This website does not sell instant digital products or accept automated online payments. Refund and cancellation terms for custom development work are established transparently inside each individual written project agreement."
      breadcrumbLabel="Refund Policy"
      lastUpdated={LAST_UPDATED}
      toc={TOC}
      jsonLd={jsonLd}
    >
      <div className="lgl-notice">
        <strong>Summary:</strong> Because no online checkout exists on this
        website, there is no universal automated refund window. Every paid
        engagement specifies its own milestone, cancellation, and refund terms in
        writing before work begins.
      </div>

      <section id="no-online-checkout">
        <h2>1. No Online Payments on This Website</h2>
        <p>
          You cannot purchase services directly through this website, and no
          payment gateway or credit-card checkout is integrated. Inquiries sent
          through the site are strictly for discussing potential projects.
        </p>
      </section>

      <section id="written-agreement">
        <h2>2. Governed by Individual Written Agreement</h2>
        <p>
          For custom web development, redesign, API, dashboard, or maintenance
          work, all payment schedules, milestone approvals, deposit terms, and
          refund eligibility are defined solely in the written proposal, invoice,
          or contract agreed upon by both parties.
        </p>
      </section>

      <section id="cancellations">
        <h2>3. Project Cancellations</h2>
        <p>
          If a client chooses to cancel an active project after work has begun,
          any refund or remaining balance will reflect the work already completed
          and approved milestones up to the cancellation date, as specified in the
          project agreement.
        </p>
      </section>

      <section id="third-party-costs">
        <h2>4. Third-Party Expenses</h2>
        <p>
          Direct third-party expenses paid on a client&apos;s behalf—such as domain
          registrations, hosting plans, paid fonts, stock assets, or external API
          subscriptions—are generally non-refundable once purchased, subject to
          each third-party vendor&apos;s own policy.
        </p>
      </section>

      <section id="disputes">
        <h2>5. Questions &amp; Resolution</h2>
        <p>
          If you have a question regarding an invoice or active engagement, please
          reach out directly via email at{" "}
          <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>{" "}
          so we can review and resolve it promptly and fairly. See also our{" "}
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </p>
      </section>
    </LegalPageShell>
  );
}
