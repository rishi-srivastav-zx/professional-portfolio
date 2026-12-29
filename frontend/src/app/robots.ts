import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/services", "/projects", "/projects/", "/blog", "/blog/"],
        disallow: ["/admin", "/admin/", "/login-page", "/api/"],
      },
      // Search & answer retrieval crawlers (explicitly allowed for discovery & citations)
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "PerplexityBot",
          "Applebot",
          "DuckDuckBot",
        ],
        allow: ["/", "/services", "/projects", "/projects/", "/blog", "/blog/"],
        disallow: ["/admin", "/admin/", "/login-page", "/api/"],
      },
      // Model training crawlers — currently allowed for brand/entity visibility.
      // Switch to disallow: ["/"] if you prefer to opt out of AI model training.
      {
        userAgent: ["GPTBot", "Google-Extended", "ClaudeBot"],
        allow: ["/", "/services", "/projects", "/projects/", "/blog", "/blog/"],
        disallow: ["/admin", "/admin/", "/login-page", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
