import type { Metadata } from "next";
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
  BlogHero,
  BlogFeatured,
  BlogListingClient,
  BlogClosing,
} from "@/components/blog";
import {
  BLOG_CATEGORIES,
  PERSON_ID,
  PROFILE,
  SITE_URL,
  buildBreadcrumbSchema,
  buildPersonSchema,
} from "@/lib";
import { getPublicBlogPostsServer } from "@/lib/cms-server";
import "@/components/blog/blog.css";

export const revalidate = 300;

const BLOG_OG_IMAGE = "/assets/images/thumbs/service-fullstack-bright.jpg";

export const metadata: Metadata = {
  title: `Engineering Blog — ${PROFILE.fullName}`,
  description:
    "Full-stack engineering notes, Next.js guides, Node.js REST API patterns, dashboard UX tips, and practical AI workflows by Rishi Srivastav.",
  keywords: [
    "Engineering Blog",
    "Next.js",
    "React",
    "Node.js",
    "TypeScript",
    "REST APIs",
    "Full Stack Development",
    PROFILE.fullName,
  ],
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: `Engineering Blog — ${PROFILE.fullName}`,
    description:
      "Full-stack engineering notes, Next.js guides, Node.js REST API patterns, dashboard UX tips, and practical AI workflows by Rishi Srivastav.",
    type: "website",
    locale: "en_IN",
    siteName: PROFILE.fullName,
    url: `${SITE_URL}/blog`,
    images: [
      {
        url: BLOG_OG_IMAGE,
        width: 1344,
        height: 756,
        alt: `${PROFILE.fullName} — Engineering Blog`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Engineering Blog — ${PROFILE.fullName}`,
    description:
      "Full-stack engineering notes, Next.js guides, Node.js REST API patterns, dashboard UX tips, and practical AI workflows by Rishi Srivastav.",
    images: [BLOG_OG_IMAGE],
  },
};

export default async function BlogPage() {
  const allPosts = await getPublicBlogPostsServer();
  const featuredPost = allPosts.find((p) => p.featured) ?? allPosts[0] ?? null;
  const listingPosts = featuredPost
    ? allPosts.filter((p) => p.slug !== featuredPost.slug)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
      ]),
      {
        "@type": "Blog",
        "@id": `${SITE_URL}/blog#blog`,
        name: `${PROFILE.fullName} — Personal Journal`,
        description:
          "Development notes, engineering decisions, and full-stack lessons.",
        url: `${SITE_URL}/blog`,
        author: { "@id": PERSON_ID },
        blogPost: allPosts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          url: `${SITE_URL}/blog/${post.slug}`,
          image: `${SITE_URL}${post.coverImage}`,
          author: { "@id": PERSON_ID },
        })),
      },
    ],
  };

  return (
    <>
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
            <BlogHero
              totalArticles={allPosts.length}
              totalCategories={BLOG_CATEGORIES.length - 1}
            />
            {featuredPost ? <BlogFeatured post={featuredPost} /> : null}
            <BlogListingClient posts={listingPosts} />
            <BlogClosing />
          </main>
          <FooterSection />
        </div>
      </div>
    </>
  );
}
