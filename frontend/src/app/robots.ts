import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const PUBLIC_ALLOW = [
  "/",
  "/about",
  "/services",
  "/projects",
  "/projects/",
  "/blog",
  "/blog/",
  "/contact",
  "/sitemap",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cookie-policy",
  "/disclaimer",
  "/refund-policy",
  "/acceptable-use-policy",
];

const PRIVATE_DISALLOW = ["/admin", "/admin/", "/login-page", "/api/"];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      // Search indexing & user-initiated retrieval crawlers (explicitly allowed for discovery & citations)
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Claude-SearchBot",
          "Claude-User",
          "Applebot",
          "DuckDuckBot",
        ],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      // AI model training crawlers — separated explicitly from search/retrieval crawlers.
      // Currently allowed for brand/entity understanding; change `allow` to `disallow: ["/"]` to opt out.
      {
        userAgent: ["GPTBot", "Google-Extended", "ClaudeBot"],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
