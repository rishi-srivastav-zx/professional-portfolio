import { PROFILE } from "./profile";

/**
 * Normalized canonical site URL without trailing slash.
 * Supports overriding via NEXT_PUBLIC_SITE_URL in production deployments.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    PROFILE.contact.portfolioUrl ||
    "https://rishisrivastav3d.vercel.app";
  return raw.replace(/\/+$/, "");
}

export const SITE_URL = getSiteUrl();
export const SITE_NAME = `${PROFILE.fullName} — ${PROFILE.shortRole}`;
export const DEFAULT_OG_IMAGE = "/assets/images/thumbs/about-three-thumb.png";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildPersonSchema() {
  const knowsAbout = [
    ...PROFILE.skills.frontend,
    ...PROFILE.skills.backendAndDatabase,
    ...PROFILE.skills.toolsAndPlatforms,
    ...PROFILE.skills.focusAreas,
  ];

  const sameAs = [PROFILE.contact.linkedinUrl].filter(Boolean);

  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PROFILE.fullName,
    givenName: PROFILE.firstName,
    jobTitle: PROFILE.shortRole,
    description: PROFILE.headline,
    url: SITE_URL,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    email: `mailto:${PROFILE.contact.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dehradun",
      addressRegion: "Uttarakhand",
      addressCountry: "IN",
    },
    worksFor: PROFILE.experience[0]
      ? {
          "@type": "Organization",
          name: PROFILE.experience[0].company,
        }
      : undefined,
    alumniOf: PROFILE.education.map((edu) => ({
      "@type": "CollegeOrUniversity",
      name: edu.institution,
    })),
    knowsAbout: Array.from(new Set(knowsAbout)),
    sameAs,
  };
}

export function buildWebsiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: PROFILE.fullName,
    description: PROFILE.headline,
    inLanguage: "en",
    publisher: { "@id": PERSON_ID },
  };
}

export function buildHomeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildWebsiteSchema(),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: SITE_NAME,
        description: PROFILE.headline,
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[],
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
