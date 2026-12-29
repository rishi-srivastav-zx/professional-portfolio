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
import { ServicesPageView } from "@/components/services/ServicesPageView";
import {
  PERSON_ID,
  PROFILE,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  buildBreadcrumbSchema,
  buildPersonSchema,
} from "@/lib";
import { SERVICES } from "@/components/rishi-srivastav-—-services/src/data/services";

const SERVICES_OG_IMAGE =
  "/assets/images/services/hero_dev_composition_1798028017571.jpg";

export const metadata: Metadata = {
  title: `Services — ${PROFILE.fullName} | ${PROFILE.shortRole}`,
  description:
    "Web development services by Rishi Srivastav: custom websites, React & Next.js apps, Node.js APIs, admin dashboards, redesigns, and technical SEO.",
  alternates: {
    canonical: `${SITE_URL}/services`,
  },
  openGraph: {
    title: `Services — ${PROFILE.fullName}`,
    description:
      "Modern websites, full-stack web applications, REST APIs, dashboards, performance & SEO engineering.",
    type: "website",
    url: `${SITE_URL}/services`,
    images: [
      {
        url: SERVICES_OG_IMAGE,
        width: 1200,
        height: 800,
        alt: `Web development services by ${PROFILE.fullName}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Services — ${PROFILE.fullName}`,
    description:
      "Modern websites, full-stack web applications, REST APIs, dashboards, performance & SEO engineering.",
    images: [SERVICES_OG_IMAGE],
  },
};

export default function ServicesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/services#webpage`,
        url: absoluteUrl("/services"),
        name: `Services — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "OfferCatalog",
          name: "Web Development Services",
          itemListElement: SERVICES.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.summary,
              provider: { "@id": PERSON_ID },
              url: `${SITE_URL}/services#${service.id}`,
            },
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
      <main>
        <ServicesPageView />
      </main>
      <FooterSection />
    </>
  );
}
