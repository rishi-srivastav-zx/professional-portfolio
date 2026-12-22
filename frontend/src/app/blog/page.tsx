import type { Metadata } from "next";
import {
  Preloader,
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
  PROFILE,
  getAllBlogPosts,
  getFeaturedBlogPost,
} from "@/lib";
import "@/components/blog/blog.css";

const SITE_URL = PROFILE.contact.portfolioUrl.replace(/\/$/, "");

export const metadata: Metadata = {
  title: `Blog — ${PROFILE.fullName}`,
  description:
    "Development notes, engineering decisions, full-stack guides, and lessons learned building modern web applications.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: `Blog — ${PROFILE.fullName}`,
    description:
      "Exploring development, creative technology, engineering decisions, and lessons learned along the way.",
    type: "website",
    url: `${SITE_URL}/blog`,
  },
};

export default function BlogPage() {
  const allPosts = getAllBlogPosts();
  const featuredPost = getFeaturedBlogPost();
  const listingPosts = allPosts.filter((p) => p.slug !== featuredPost.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${PROFILE.fullName} — Personal Journal`,
    description:
      "Development notes, engineering decisions, and full-stack lessons.",
    url: `${SITE_URL}/blog`,
    author: {
      "@type": "Person",
      name: PROFILE.fullName,
      url: SITE_URL,
    },
    blogPost: allPosts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      url: `${SITE_URL}/blog/${post.slug}`,
      image: `${SITE_URL}${post.coverImage}`,
    })),
  };

  return (
    <>
      <Preloader />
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
            <BlogFeatured post={featuredPost} />
            <BlogListingClient posts={listingPosts} />
            <BlogClosing />
          </main>
          <FooterSection />
        </div>
      </div>
    </>
  );
}
