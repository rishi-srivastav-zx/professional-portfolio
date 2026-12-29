import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { SERVICES } from "@/components/rishi-srivastav-—-services/src/data/services";
import {
  DEFAULT_OG_IMAGE,
  PROFILE,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  buildBreadcrumbSchema,
} from "@/lib";
import { getPublicBlogPostsServer } from "@/lib/cms-server";
import { getPublishedProjectsServer } from "@/lib/projects";

export const revalidate = 300;

const PATH = "/sitemap";

export const metadata: Metadata = {
  title: `Sitemap — ${PROFILE.fullName}`,
  description:
    "HTML sitemap listing every public page, portfolio project, web development service, blog article, contact page, and legal policy on rishicodeworks.vercel.app.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Sitemap — ${PROFILE.fullName}`,
    description:
      "Complete directory of public pages, projects, services, blog articles, and policies.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1000, height: 1200, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Sitemap — ${PROFILE.fullName}`,
    description:
      "Complete directory of public pages, projects, services, blog articles, and policies.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function HtmlSitemapPage() {
  const [projects, blogPosts] = await Promise.all([
    getPublishedProjectsServer(),
    getPublicBlogPostsServer(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Sitemap", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Sitemap — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };

  return (
    <LegalPageShell
      eyebrow="Navigation Directory"
      title="Website Sitemap"
      lead="A complete directory of all publicly accessible pages, projects, services, articles, and legal policies on this website. Administrative, login, and internal API routes are excluded."
      breadcrumbLabel="Sitemap"
      jsonLd={jsonLd}
    >
      <div className="lgl-sitemap-grid">
        <section className="lgl-sitemap-group">
          <h2>Main Navigation</h2>
          <ul className="lgl-sitemap-list">
            <li className="lgl-sitemap-item">
              <Link href="/">Home</Link>
              <p>Portfolio overview, hero, featured work, services, experience, and contact.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/about">About</Link>
              <p>Background, engineering experience, skills, education, and certifications.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/services">Services</Link>
              <p>Full-stack, frontend, backend API, dashboard, redesign, and SEO services.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/projects">Projects</Link>
              <p>Published portfolio projects and case study details.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/blog">Blog</Link>
              <p>Engineering essays, technical notes, and architecture guides.</p>
            </li>
          </ul>
        </section>

        <section className="lgl-sitemap-group">
          <h2>Portfolio &amp; Projects</h2>
          <ul className="lgl-sitemap-list">
            <li className="lgl-sitemap-item">
              <Link href="/projects">All Projects</Link>
              <p>Browse all published web development case studies.</p>
            </li>
            {projects.map((project) => (
              <li key={project.id} className="lgl-sitemap-item">
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                <p>{project.category}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lgl-sitemap-group">
          <h2>Services</h2>
          <ul className="lgl-sitemap-list">
            {SERVICES.map((service) => (
              <li key={service.id} className="lgl-sitemap-item">
                <Link href={`/services#${service.id}`}>{service.title}</Link>
                <p>{service.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lgl-sitemap-group">
          <h2>Blog &amp; Resources</h2>
          <ul className="lgl-sitemap-list">
            <li className="lgl-sitemap-item">
              <Link href="/blog">All Articles</Link>
              <p>Browse every published technical article.</p>
            </li>
            {blogPosts.map((post) => (
              <li key={post.id} className="lgl-sitemap-item">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                <p>{post.category} • {post.readTime}</p>
              </li>
            ))}
            <li className="lgl-sitemap-item">
              <a href="/rss.xml">RSS Feed (rss.xml)</a>
              <p>Subscribe to new engineering blog articles.</p>
            </li>
            <li className="lgl-sitemap-item">
              <a href="/sitemap.xml">XML Sitemap (sitemap.xml)</a>
              <p>Machine-readable XML sitemap for search engines.</p>
            </li>
            <li className="lgl-sitemap-item">
              <a href="/llms.txt">AI Summary (llms.txt)</a>
              <p>Concise text summary for AI assistants and crawlers.</p>
            </li>
          </ul>
        </section>

        <section className="lgl-sitemap-group">
          <h2>Contact</h2>
          <ul className="lgl-sitemap-list">
            <li className="lgl-sitemap-item">
              <Link href="/contact">Contact Page</Link>
              <p>Project inquiries, role discussions, and direct email/phone details.</p>
            </li>
            <li className="lgl-sitemap-item">
              <a href={`mailto:${PROFILE.contact.email}`}>{PROFILE.contact.email}</a>
              <p>Direct email contact.</p>
            </li>
            <li className="lgl-sitemap-item">
              <a
                href={PROFILE.contact.linkedinUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                LinkedIn Profile
              </a>
              <p>Professional profile and experience on LinkedIn.</p>
            </li>
          </ul>
        </section>

        <section className="lgl-sitemap-group">
          <h2>Legal &amp; Policies</h2>
          <ul className="lgl-sitemap-list">
            <li className="lgl-sitemap-item">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <p>Data collection, storage, third-party providers, and deletion rights.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
              <p>Website usage terms, IP ownership, scope, and liability.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/cookie-policy">Cookie Policy</Link>
              <p>Essential session/CSRF cookies and browser storage details.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/disclaimer">Disclaimer</Link>
              <p>General information, demos, AI assistant, and external link disclaimers.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/refund-policy">Refund Policy</Link>
              <p>Cancellation and refund terms for custom agreements.</p>
            </li>
            <li className="lgl-sitemap-item">
              <Link href="/acceptable-use-policy">Acceptable Use Policy</Link>
              <p>Prohibited misuse, unauthorized access, and abuse rules.</p>
            </li>
          </ul>
        </section>
      </div>
    </LegalPageShell>
  );
}
