import type { Metadata } from "next";
import Link from "next/link";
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

const PATH = "/about";

export const metadata: Metadata = {
  title: `About ${PROFILE.fullName} | Full Stack Developer`,
  description:
    "Learn about Rishi Srivastav, a Full Stack Developer and Software Engineer in Dehradun specializing in React, Next.js, Node.js, TypeScript, and PostgreSQL.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `About — ${PROFILE.fullName}`,
    description:
      "Background, experience, technical skills, education, and engineering focus of Rishi Srivastav.",
    type: "profile",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `About — ${PROFILE.fullName}`,
    description:
      "Background, experience, technical skills, education, and engineering focus of Rishi Srivastav.",
    images: [DEFAULT_OG_IMAGE],
  },
};

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Technical Skills" },
  { id: "education", label: "Education & Certifications" },
  { id: "connect", label: "Work Together" },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "About", path: PATH },
      ]),
      {
        "@type": "AboutPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `About — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="About"
      title={`About ${PROFILE.fullName}`}
      lead={PROFILE.headline}
      breadcrumbLabel="About"
      toc={TOC}
      jsonLd={jsonLd}
    >
      <section id="overview">
        <h2>Overview</h2>
        {PROFILE.summary.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </section>

      <section id="experience">
        <h2>Experience</h2>
        {PROFILE.experience.map((exp) => (
          <div key={exp.company} style={{ marginBottom: 24 }}>
            <h3>
              {exp.role} — {exp.company}
            </h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 10 }}>
              {exp.duration} • {exp.location}
            </p>
            <ul>
              {exp.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section id="skills">
        <h2>Technical Skills</h2>
        <div className="lgl-table-wrap">
          <table className="lgl-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Technologies &amp; Focus</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Frontend</strong></td>
                <td>{PROFILE.skills.frontend.join(", ")}</td>
              </tr>
              <tr>
                <td><strong>Backend &amp; Databases</strong></td>
                <td>{PROFILE.skills.backendAndDatabase.join(", ")}</td>
              </tr>
              <tr>
                <td><strong>Tools &amp; Platforms</strong></td>
                <td>{PROFILE.skills.toolsAndPlatforms.join(", ")}</td>
              </tr>
              <tr>
                <td><strong>Focus Areas</strong></td>
                <td>{PROFILE.skills.focusAreas.join(", ")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="education">
        <h2>Education &amp; Certifications</h2>
        <ul>
          {PROFILE.education.map((edu) => (
            <li key={edu.institution}>
              <strong>{edu.institution}</strong> — {edu.degree}
              {edu.duration ? ` (${edu.duration})` : ""}
            </li>
          ))}
          {PROFILE.certifications.map((cert) => (
            <li key={cert.title}>
              <strong>{cert.provider}</strong> — {cert.title}
            </li>
          ))}
        </ul>
      </section>

      <section id="connect">
        <h2>Work Together</h2>
        <p>
          Explore my <Link href="/projects">portfolio projects</Link>, browse{" "}
          <Link href="/services">web development services</Link>, read{" "}
          <Link href="/blog">engineering notes</Link>, or reach out directly via
          the <Link href="/contact">contact page</Link>.
        </p>
      </section>
    </LegalPageShell>
  );
}
