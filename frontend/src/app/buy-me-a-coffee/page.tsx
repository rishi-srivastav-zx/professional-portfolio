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
import { BuyMeCoffeePageView } from "@/components/buy-me-coffee";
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

const PATH = "/buy-me-a-coffee";

export const metadata: Metadata = {
  title: `Buy Me a Coffee — ${PROFILE.fullName}`,
  description:
    "Support Rishi Srivastav's engineering blog posts, open-source guides, and web development work.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: `Buy Me a Coffee — ${PROFILE.fullName}`,
    description:
      "Support ongoing full-stack engineering notes, tutorials, and open web experiments.",
    type: "website",
    url: `${SITE_URL}${PATH}`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: PROFILE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Buy Me a Coffee — ${PROFILE.fullName}`,
    description:
      "Support ongoing full-stack engineering notes, tutorials, and open web experiments.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function BuyMeACoffeePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Buy Me a Coffee", path: PATH },
      ]),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: `Buy Me a Coffee — ${PROFILE.fullName}`,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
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
      <BuyMeCoffeePageView />
      <FooterSection />
    </>
  );
}
