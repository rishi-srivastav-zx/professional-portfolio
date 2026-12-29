import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  PERSON_ID,
  PROFILE,
  SITE_URL,
  absoluteUrl,
  buildBreadcrumbSchema,
  buildPersonSchema,
} from "@/lib";
import {
  getPublishedProjectBySlugServer,
  getPublishedProjectsServer,
} from "@/lib/projects";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getPublishedProjectsServer();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlugServer(slug);

  if (!project) {
    return {
      title: `Project Not Found — ${PROFILE.fullName}`,
      robots: { index: false, follow: true },
    };
  }

  const canonical = `${SITE_URL}/projects/${project.slug}`;
  const ogImage = project.thumbnail ? absoluteUrl(project.thumbnail) : undefined;

  return {
    title: `${project.title} — ${PROFILE.fullName}`,
    description: project.description,
    keywords: [project.title, project.category, ...project.technologies],
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${project.title} — ${PROFILE.fullName}`,
      description: project.description,
      type: "article",
      url: canonical,
      images: ogImage
        ? [
            {
              url: ogImage,
              width: 1200,
              height: 900,
              alt: `${project.title} — ${project.category}`,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — ${PROFILE.fullName}`,
      description: project.description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlugServer(slug);

  if (!project) {
    notFound();
  }

  const allProjects = await getPublishedProjectsServer();
  const related = allProjects
    .filter((item) => item.slug !== project.slug)
    .slice(0, 2);

  const canonical = absoluteUrl(`/projects/${project.slug}`);
  const isExternalLive =
    project.liveUrl &&
    /^https?:\/\//i.test(project.liveUrl) &&
    project.liveUrl.replace(/\/+$/, "") !== SITE_URL;
  const isExternalGithub =
    project.githubUrl && /^https?:\/\//i.test(project.githubUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: project.title, path: `/projects/${project.slug}` },
      ]),
      {
        "@type": "CreativeWork",
        "@id": `${canonical}#project`,
        name: project.title,
        description: project.longDescription || project.description,
        url: canonical,
        image: project.thumbnail ? absoluteUrl(project.thumbnail) : undefined,
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        genre: project.category,
        keywords: project.technologies.join(", "),
        dateModified: project.updatedAt || undefined,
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
        <article>
          <header style={{ padding: "120px 0 40px" }}>
            <div className="container tw-container-1800-px">
              <nav
                aria-label="Breadcrumb"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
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
                <Link
                  href="/projects"
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  Projects
                </Link>
                <span aria-hidden="true">/</span>
                <span style={{ color: "#02080d", fontWeight: 500 }}>
                  {project.title}
                </span>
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
                {project.category}
              </p>

              <h1
                style={{
                  fontSize: "clamp(2.25rem, 5vw, 4rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.08,
                  maxWidth: "20ch",
                  marginBottom: 18,
                }}
              >
                {project.title}
              </h1>

              <p
                style={{
                  fontSize: 19,
                  lineHeight: 1.6,
                  color: "#374151",
                  maxWidth: "65ch",
                  marginBottom: 28,
                }}
              >
                {project.description}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {isExternalLive ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="bg-black text-white fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
                    style={{ textDecoration: "none" }}
                  >
                    Live Preview <i className="ph ph-arrow-up-right" aria-hidden="true" />
                  </a>
                ) : null}
                {isExternalGithub ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
                    style={{ textDecoration: "none" }}
                  >
                    Source Code <i className="ph ph-github-logo" aria-hidden="true" />
                  </a>
                ) : null}
                <Link
                  href="/#contact"
                  className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
                  style={{ textDecoration: "none" }}
                >
                  Discuss a Similar Project
                </Link>
              </div>
            </div>
          </header>

          <section style={{ padding: "0 0 64px" }}>
            <div className="container tw-container-1800-px">
              <div
                style={{
                  borderRadius: 20,
                  overflow: "hidden",
                  border: "1px solid rgba(2, 8, 13, 0.08)",
                  background: "#ffffff",
                  marginBottom: 48,
                }}
              >
                <img
                  src={project.thumbnail}
                  alt={`${project.title} preview`}
                  width={1200}
                  height={900}
                  decoding="async"
                  style={{
                    width: "100%",
                    maxHeight: 680,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: 40,
                }}
              >
                <div>
                  <h2
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      marginBottom: 16,
                    }}
                  >
                    Overview
                  </h2>
                  <p
                    style={{
                      fontSize: 16,
                      lineHeight: 1.75,
                      color: "#374151",
                      margin: 0,
                    }}
                  >
                    {project.longDescription || project.description}
                  </p>
                </div>

                <div>
                  <h2
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      marginBottom: 16,
                    }}
                  >
                    Technologies Used
                  </h2>
                  {project.technologies.length > 0 ? (
                    <ul
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 10,
                        listStyle: "none",
                        padding: 0,
                        margin: "0 0 24px",
                      }}
                    >
                      {project.technologies.map((tech) => (
                        <li
                          key={tech}
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            padding: "8px 14px",
                            borderRadius: 999,
                            background: "#ffffff",
                            border: "1px solid rgba(2, 8, 13, 0.12)",
                            color: "#02080d",
                          }}
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <p style={{ fontSize: 14, color: "#4b5563", margin: 0 }}>
                    Built by{" "}
                    <Link
                      href="/"
                      style={{ color: "#02080d", fontWeight: 600 }}
                    >
                      {PROFILE.fullName}
                    </Link>{" "}
                    — explore{" "}
                    <Link
                      href="/services"
                      style={{ color: "#ff5100", fontWeight: 600 }}
                    >
                      related web development services
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </section>

          {related.length > 0 && (
            <section style={{ padding: "0 0 120px" }}>
              <div className="container tw-container-1800-px">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 24,
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <h2 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>
                    More Projects
                  </h2>
                  <Link
                    href="/projects"
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#02080d",
                      textDecoration: "none",
                    }}
                  >
                    View All Projects →
                  </Link>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: 24,
                  }}
                >
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      href={`/projects/${item.slug}`}
                      style={{
                        display: "block",
                        padding: 24,
                        borderRadius: 16,
                        background: "#ffffff",
                        border: "1px solid rgba(2, 8, 13, 0.08)",
                        color: "#02080d",
                        textDecoration: "none",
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
                        {item.category}
                      </span>
                      <h3 style={{ fontSize: 22, fontWeight: 700, margin: "8px 0" }}>
                        {item.title}
                      </h3>
                      <p style={{ fontSize: 14, color: "#4b5563", margin: 0 }}>
                        {item.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </article>
      </main>
      <FooterSection />
    </>
  );
}
