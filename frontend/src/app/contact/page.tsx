import type { Metadata } from "next";
import Link from "next/link";
import { FooterContactForm } from "@/components/layout/FooterContactForm";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import {
  DEFAULT_OG_IMAGE,
  PERSON_ID,
  PROFILE,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  buildBreadcrumbSchema,
  buildPersonSchema,
} from "@/lib";

const PATH = "/contact";

export const metadata: Metadata = {
  title: `Contact ${PROFILE.fullName} | Full Stack Developer`,
  description:
    "Get in touch with Rishi Srivastav for full-stack web development projects, React & Next.js applications, admin dashboards, APIs, or engineering roles.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Contact — ${PROFILE.fullName}`,
    description:
      "Send a project inquiry, discuss a role, or connect with Rishi Srivastav in Dehradun, India.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Contact — ${PROFILE.fullName}`,
    description:
      "Send a project inquiry, discuss a role, or connect with Rishi Srivastav in Dehradun, India.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Contact", path: PATH },
      ]),
      {
        "@type": "ContactPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Contact — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Contact"
      title="Let's Build Something Meaningful"
      lead="Have a web application, admin dashboard, redesign, API integration, or full-stack role in mind? Send a message below or reach out directly by email."
      breadcrumbLabel="Contact"
      jsonLd={jsonLd}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 40,
          alignItems: "start",
        }}
      >
        <div className="lgl-prose">
          <section>
            <h2>Direct Contact Details</h2>
            <ul>
              <li>
                <strong>Name:</strong> {PROFILE.fullName}
              </li>
              <li>
                <strong>Role:</strong> {PROFILE.shortRole}
              </li>
              <li>
                <strong>Location:</strong> {PROFILE.contact.location}
              </li>
              <li>
                <strong>Email:</strong>{" "}
                <a href={`mailto:${PROFILE.contact.email}`}>
                  {PROFILE.contact.email}
                </a>
              </li>
              <li>
                <strong>Phone:</strong>{" "}
                <a href={PROFILE.contact.phoneHref}>
                  {PROFILE.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <strong>LinkedIn:</strong>{" "}
                <a
                  href={PROFILE.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  linkedin.com/in/rishi-srivastav-13a017293
                </a>
              </li>
            </ul>
            <p style={{ fontSize: 13.5, color: "#64748b", marginTop: 16 }}>
              By submitting the form, you acknowledge our{" "}
              <Link href="/privacy-policy">Privacy Policy</Link> and{" "}
              <Link href="/acceptable-use-policy">Acceptable Use Policy</Link>.
              Do not send passwords or sensitive payment details via this form.
            </p>
          </section>
        </div>

        <div
          style={{
            background: "#0b0f14",
            borderRadius: 16,
            padding: "32px 28px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <FooterContactForm />
        </div>
      </div>
    </LegalPageShell>
  );
}
