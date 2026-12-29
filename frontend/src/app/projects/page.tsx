import type { Metadata } from "next";
import Link from "next/link";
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
import { getPublishedProjectsServer } from "@/lib/projects";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Projects — ${PROFILE.fullName} | ${PROFILE.shortRole}`,
  description:
    "Explore full-stack web applications, enterprise admin dashboards, REST APIs, and optimization projects engineered by Rishi Srivastav.",
  alternates: {
    canonical: `${SITE_URL}/projects`,
  },
  openGraph: {
    title: `Projects — ${PROFILE.fullName}`,
    description:
      "Full-stack web applications, admin dashboards, APIs, and technical SEO projects by Rishi Srivastav.",
    type: "website",
    url: `${SITE_URL}/projects`,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1000,
        height: 1200,
        alt: `Projects by ${PROFILE.fullName}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Projects — ${PROFILE.fullName}`,
    description:
      "Full-stack web applications, admin dashboards, APIs, and technical SEO projects by Rishi Srivastav.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjectsServer();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/projects#webpage`,
        url: absoluteUrl("/projects"),
        name: `Projects — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/projects/${project.slug}`),
            name: project.title,
          })),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Overlays />
      <MagicCursor />
      <ToastContainer />
      <BackToTop />
      <MobileOffcanvas />
      <Header />
      <main style={{ background: "#faf9f7", color: "#02080d" }}>
        <section style={{ padding: "120px 0 48px" }}>
          <div className="container tw-container-1800-px">
            <nav
              aria-label="Breadcrumb"
              style={{
                display: "flex",
                gap: 8,
                fontSize: 13,
                color: "#6b7280",
                marginBottom: 20,
              }}
            >
              <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span style={{ color: "#02080d", fontWeight: 500 }}>Projects</span>
            </nav>

            <p
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#ff5100",
                marginBottom: 12,
              }}
            >
              Selected Work
            </p>
            <h1
              style={{
                fontSize: "clamp(2.25rem, 5vw, 4rem)",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.08,
                maxWidth: "18ch",
                marginBottom: 18,
              }}
            >
              Projects &amp; Case Studies
            </h1>
            <p
              style={{
                fontSize: 18,
                lineHeight: 1.6,
                color: "#4b5563",
                maxWidth: "60ch",
                margin: 0,
              }}
            >
              Production web applications, modular admin dashboards, user
              management systems, and full-stack platforms built with React,
              Next.js, Node.js, TypeScript, MongoDB, and PostgreSQL.
            </p>
          </div>
        </section>

        <section style={{ padding: "16px 0 120px" }}>
          <div className="container tw-container-1800-px">
            {projects.length === 0 ? (
              <div
                style={{
                  padding: "48px 24px",
                  borderRadius: 16,
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  textAlign: "center",
                }}
              >
                <p style={{ margin: 0, color: "#4b5563" }}>
                  No published projects are available right now.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: 28,
                }}
              >
                {projects.map((project) => (
                  <article
                    key={project.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: 18,
                      overflow: "hidden",
                      background: "#ffffff",
                      border: "1px solid rgba(2, 8, 13, 0.08)",
                    }}
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      aria-label={`View case study: ${project.title}`}
                      style={{ display: "block", overflow: "hidden" }}
                    >
                      <img
                        src={project.thumbnail}
                        alt={`${project.title} — ${project.category}`}
                        width={1200}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: "100%",
                          aspectRatio: "4 / 3",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </Link>

                    <div
                      style={{
                        padding: 24,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        flex: 1,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: "#ff5100",
                        }}
                      >
                        {project.category}
                      </span>
                      <h2
                        style={{
                          fontSize: 24,
                          fontWeight: 700,
                          lineHeight: 1.2,
                          margin: 0,
                        }}
                      >
                        <Link
                          href={`/projects/${project.slug}`}
                          style={{ color: "#02080d", textDecoration: "none" }}
                        >
                          {project.title}
                        </Link>
                      </h2>
                      <p
                        style={{
                          fontSize: 15,
                          lineHeight: 1.6,
                          color: "#4b5563",
                          margin: 0,
                        }}
                      >
                        {project.description}
                      </p>

                      {project.technologies.length > 0 && (
                        <ul
                          aria-label={`${project.title} technologies`}
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 8,
                            listStyle: "none",
                            padding: 0,
                            margin: "4px 0 0",
                          }}
                        >
                          {project.technologies.map((tech) => (
                            <li
                              key={tech}
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                padding: "5px 10px",
                                borderRadius: 999,
                                background: "#f3f4f6",
                                color: "#111827",
                              }}
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div style={{ marginTop: "auto", paddingTop: 12 }}>
                        <Link
                          href={`/projects/${project.slug}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#02080d",
                            textDecoration: "none",
                          }}
                        >
                          <span>View Project Details</span>
                          <i className="ph ph-arrow-up-right" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <FooterSection />
    </>
  );
}
