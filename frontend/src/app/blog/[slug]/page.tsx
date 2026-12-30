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
  BlogReadingProgress,
  BlogTableOfContents,
  BlogArticleContent,
  BlogClosing,
} from "@/components/blog";
import {
  PERSON_ID,
  PROFILE,
  SITE_URL,
  buildBreadcrumbSchema,
  buildPersonSchema,
  formatBlogDate,
} from "@/lib";
import {
  getPublicBlogPostBySlugServer,
  getPublicBlogPostsServer,
} from "@/lib/cms-server";
import "@/components/blog/blog.css";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPublicBlogPostsServer();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlugServer(slug);

  if (!post) {
    return {
      title: `Article Not Found — ${PROFILE.fullName}`,
    };
  }

  const ogImageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${SITE_URL}${post.coverImage.replace(/\.webp$/i, ".jpg")}`;

  return {
    title: post.title,
    description: post.excerpt,
    keywords: [post.category, ...post.tags, PROFILE.fullName],
    authors: [{ name: post.author?.name || PROFILE.fullName, url: SITE_URL }],
    alternates: {
      canonical: `${SITE_URL}/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      locale: "en_IN",
      siteName: PROFILE.fullName,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      section: post.category,
      tags: post.tags,
      authors: [post.author?.name || PROFILE.fullName],
      url: `${SITE_URL}/blog/${post.slug}`,
      images: [
        {
          url: ogImageUrl,
          width: 1344,
          height: 756,
          alt: post.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPublicBlogPostBySlugServer(slug),
    getPublicBlogPostsServer(),
  ]);

  if (!post) {
    notFound();
  }

  const headings = post.content
    .filter(
      (block): block is Extract<typeof block, { type: "heading" }> =>
        block.type === "heading" && block.level === 2
    )
    .map((h) => ({ id: h.id, text: h.text }));

  const currentIdx = allPosts.findIndex((p) => p.slug === post.slug);
  const previous = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const next =
    currentIdx !== -1 && currentIdx < allPosts.length - 1
      ? allPosts[currentIdx + 1]
      : null;
  const others = allPosts.filter((p) => p.slug !== post.slug);
  const related = [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, 3);

  const serviceLinkByCategory: Record<
    string,
    { label: string; href: string }
  > = {
    "React & Next.js": {
      label: "Frontend & Next.js Development",
      href: "/services#frontend-development",
    },
    Backend: {
      label: "Backend & REST API Development",
      href: "/services#backend-api-development",
    },
    Development: {
      label: "Admin Dashboard & CMS Development",
      href: "/services#admin-dashboard-cms",
    },
    JavaScript: {
      label: "Frontend Development Services",
      href: "/services#frontend-development",
    },
    "AI & Technology": {
      label: "Full-Stack Web Development",
      href: "/services#full-stack-web-development",
    },
    "Personal Learnings": {
      label: "Website Maintenance & Engineering Support",
      href: "/services#maintenance-support",
    },
  };

  const projectLinkByCategory: Record<
    string,
    { label: string; href: string }
  > = {
    "React & Next.js": {
      label: "Enterprise Dashboards Case Study",
      href: "/projects/enterprise-dashboards",
    },
    Backend: {
      label: "User Management Systems Case Study",
      href: "/projects/user-management-systems",
    },
    Development: {
      label: "Activity Logs Dashboard Case Study",
      href: "/projects/activity-logs-dashboard",
    },
    JavaScript: {
      label: "Enterprise Dashboards Case Study",
      href: "/projects/enterprise-dashboards",
    },
    "AI & Technology": {
      label: "Activity Logs Dashboard Case Study",
      href: "/projects/activity-logs-dashboard",
    },
    "Personal Learnings": {
      label: "User Management Systems Case Study",
      href: "/projects/user-management-systems",
    },
  };

  const contextualService = serviceLinkByCategory[post.category] ?? {
    label: "Web Development Services",
    href: "/services",
  };
  const contextualProject = projectLinkByCategory[post.category] ?? {
    label: "Portfolio Projects",
    href: "/projects",
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        image: `${SITE_URL}${post.coverImage}`,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}/blog/${post.slug}`,
        },
        articleSection: post.category,
        keywords: post.tags.join(", "),
      },
    ],
  };

  return (
    <>
      <BlogReadingProgress />
      <Overlays />
      <MagicCursor />
      <ToastContainer />
      <BackToTop />
      <MobileOffcanvas />
      <Header />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main className="blg-page">
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <article>
              <header className="blg-article-hero">
                <div className="blg-container">
                  <nav className="blg-breadcrumb" aria-label="Breadcrumb">
                    <Link href="/">Home</Link>
                    <span aria-hidden="true">/</span>
                    <Link href="/blog">Blog</Link>
                    <span aria-hidden="true">/</span>
                    <span>{post.category}</span>
                  </nav>

                  <div className="blg-meta-row mb-3">
                    <span className="blg-cat-pill is-accent">
                      {post.category}
                    </span>
                    <span>{formatBlogDate(post.publishedAt)}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>

                  <h1 className="blg-article-title">{post.title}</h1>
                  <p className="blg-article-excerpt">{post.excerpt}</p>

                  <div className="blg-article-author-row">
                    <div className="blg-author-chip">
                      <img
                        className="blg-author-avatar"
                        src="/assets/images/thumbs/rishi-footer-thumb.webp"
                        alt={PROFILE.fullName}
                        width={48}
                        height={48}
                      />
                      <div>
                        <p className="blg-author-name">{PROFILE.fullName}</p>
                        <p className="blg-author-role">{PROFILE.shortRole}</p>
                      </div>
                    </div>

                    <Link href="/blog" className="blg-inline-link">
                      <i
                        className="ph-bold ph-arrow-left"
                        aria-hidden="true"
                      />
                      Back to Blog
                    </Link>
                  </div>
                </div>
              </header>

              <div className="blg-container">
                <div className="blg-article-cover">
                  <img
                    src={post.coverImage}
                    alt={post.coverAlt}
                    width={1344}
                    height={756}
                    decoding="async"
                  />
                </div>

                <div className="blg-reading-grid">
                  <BlogTableOfContents headings={headings} />
                  <div>
                    <BlogArticleContent blocks={post.content} />
                    <div className="blg-tags-row" aria-label="Article tags">
                      {post.tags.map((tag) => (
                        <span key={tag} className="blg-cat-pill">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <nav
                      aria-label="Related services and projects"
                      style={{
                        marginTop: 28,
                        padding: "18px 20px",
                        borderRadius: 12,
                        border: "1px solid rgba(2, 8, 13, 0.1)",
                        background: "#ffffff",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px 20px",
                        alignItems: "center",
                        fontSize: 14,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: "#02080d",
                          fontSize: 12,
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Explore Next:
                      </span>
                      <Link href={contextualService.href} className="blg-inline-link">
                        {contextualService.label}
                      </Link>
                      <Link href={contextualProject.href} className="blg-inline-link">
                        {contextualProject.label}
                      </Link>
                      <Link href="/about" className="blg-inline-link">
                        About {PROFILE.fullName}
                      </Link>
                    </nav>

                    <aside className="blg-author-card" aria-label="About the author">
                      <img
                        className="blg-author-card-avatar"
                        src={post.author?.avatar || "/assets/images/thumbs/rishi-footer-thumb.png"}
                        alt={post.author?.name || PROFILE.fullName}
                        width={56}
                        height={56}
                      />
                      <div className="blg-author-card-body">
                        <div className="blg-author-card-top">
                          <div>
                            <span className="blg-author-card-label">Written By</span>
                            <h2 className="blg-author-card-name">
                              {post.author?.name || PROFILE.fullName}
                            </h2>
                            <p className="blg-author-card-role">
                              {post.author?.role || PROFILE.shortRole}
                            </p>
                          </div>
                          <div className="blg-author-card-links">
                            {(post.author?.linkedinUrl ?? PROFILE.contact.linkedinUrl) ? (
                              <a
                                href={post.author?.linkedinUrl ?? PROFILE.contact.linkedinUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="blg-inline-link"
                              >
                                <i className="ph-bold ph-linkedin-logo" aria-hidden="true" />
                                LinkedIn
                              </a>
                            ) : null}
                            {(post.author?.email ?? PROFILE.contact.email) ? (
                              <a
                                href={`mailto:${post.author?.email ?? PROFILE.contact.email}`}
                                className="blg-inline-link"
                              >
                                <i className="ph-bold ph-envelope" aria-hidden="true" />
                                Email
                              </a>
                            ) : null}
                            {(post.author?.portfolioUrl ?? PROFILE.contact.portfolioUrl) ? (
                              <a
                                href={post.author?.portfolioUrl ?? PROFILE.contact.portfolioUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="blg-inline-link"
                              >
                                <i className="ph-bold ph-globe" aria-hidden="true" />
                                Portfolio
                              </a>
                            ) : null}
                          </div>
                        </div>
                        <p className="blg-author-card-bio">
                          {post.author?.bio ||
                            "Full Stack Developer building scalable apps with React, Next.js, Node.js, TypeScript, and MongoDB."}
                        </p>
                      </div>
                    </aside>
                  </div>
                </div>

                {(previous || next) && (
                  <nav
                    className="blg-prev-next"
                    aria-label="Adjacent articles"
                  >
                    {previous ? (
                      <Link
                        href={`/blog/${previous.slug}`}
                        className="blg-pn-card"
                      >
                        <span className="blg-pn-label">
                          ← Previous Article
                        </span>
                        <span className="blg-pn-title">{previous.title}</span>
                      </Link>
                    ) : (
                      <div />
                    )}

                    {next ? (
                      <Link
                        href={`/blog/${next.slug}`}
                        className="blg-pn-card is-next"
                      >
                        <span className="blg-pn-label">Next Article →</span>
                        <span className="blg-pn-title">{next.title}</span>
                      </Link>
                    ) : null}
                  </nav>
                )}

                {related.length > 0 && (
                  <section
                    className="blg-related-section"
                    aria-label="Related articles"
                  >
                    <div className="blg-section-label">
                      <span>Related Articles</span>
                      <Link href="/blog" className="blg-inline-link">
                        View All
                        <i
                          className="ph-bold ph-arrow-right"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>

                    <div className="blg-related-grid">
                      {related.map((item) => (
                        <article key={item.id} className="blg-card">
                          <Link
                            href={`/blog/${item.slug}`}
                            className="blg-card-media"
                            aria-label={`Read ${item.title}`}
                          >
                            <img
                              src={item.coverImage}
                              alt={item.coverAlt}
                              width={1344}
                              height={756}
                              loading="lazy"
                              decoding="async"
                            />
                          </Link>
                          <div className="blg-card-top">
                            <span className="blg-cat-pill">
                              {item.category}
                            </span>
                            <span className="blg-meta-row">
                              {item.readTime}
                            </span>
                          </div>
                          <h3
                            className="blg-card-title"
                            style={{ fontSize: "1.35rem" }}
                          >
                            <Link href={`/blog/${item.slug}`}>
                              {item.title}
                            </Link>
                          </h3>
                        </article>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </article>

            <BlogClosing />
          </main>
          <FooterSection />
        </div>
      </div>
    </>
  );
}
