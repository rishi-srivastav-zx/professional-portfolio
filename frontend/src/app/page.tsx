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
  HeroBanner,
  AboutSection,
  ServicesMarquee,
  ServicesSection,
  PortfolioSection,
  AwardsSection,
  TestimonialsSection,
  BrandsSection,
} from "@/components/sections";
import {
  DEFAULT_OG_IMAGE,
  PROFILE,
  SITE_NAME,
  SITE_URL,
  buildHomeJsonLd,
} from "@/lib";
import {
  getPublicExperiencesServer,
  getPublicServicesServer,
  getPublicTestimonialsServer,
} from "@/lib/cms-server";
import { getPublishedProjectsServer } from "@/lib/projects";

export const revalidate = 300;

export const metadata: Metadata = {
  title: SITE_NAME,
  description: PROFILE.headline,
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    title: SITE_NAME,
    description: PROFILE.headline,
    url: `${SITE_URL}/`,
    type: "profile",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1000,
        height: 1200,
        alt: `${PROFILE.fullName} — ${PROFILE.shortRole}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: PROFILE.headline,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function HomePage() {
  const [
    homeJsonLd,
    initialProjects,
    initialServices,
    initialExperiences,
    initialTestimonials,
  ] = await Promise.all([
    Promise.resolve(buildHomeJsonLd()),
    getPublishedProjectsServer(),
    getPublicServicesServer(),
    getPublicExperiencesServer(),
    getPublicTestimonialsServer(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <Preloader />
      <Overlays />
      <MagicCursor />
      <ToastContainer />
      <BackToTop />
      <MobileOffcanvas />
      <Header />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main>
            <HeroBanner />
            <AboutSection />
            <ServicesMarquee />
            <ServicesSection
              initialServices={initialServices}
              skipInitialFetch={true}
            />
            <PortfolioSection initialProjects={initialProjects} />
            <AwardsSection
              initialExperiences={initialExperiences}
              skipInitialFetch={true}
            />
            <TestimonialsSection
              initialTestimonials={initialTestimonials}
              skipInitialFetch={true}
            />
            <BrandsSection />
          </main>
          <FooterSection />
        </div>
      </div>
    </>
  );
}
