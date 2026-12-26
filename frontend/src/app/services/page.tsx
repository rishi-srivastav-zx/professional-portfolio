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
import { PROFILE } from "@/lib";

const SITE_URL = PROFILE.contact.portfolioUrl.replace(/\/$/, "");

export const metadata: Metadata = {
  title: `Services — ${PROFILE.fullName} | ${PROFILE.shortRole}`,
  description:
    "Explore web development services by Rishi Srivastav: custom websites, full-stack apps, React & Next.js frontends, Node.js APIs, admin dashboards, redesigns, and SEO.",
  alternates: {
    canonical: `${SITE_URL}/services`,
  },
  openGraph: {
    title: `Services — ${PROFILE.fullName}`,
    description:
      "Modern websites, full-stack web applications, REST APIs, dashboards, performance & SEO engineering.",
    type: "website",
    url: `${SITE_URL}/services`,
  },
};

export default function ServicesPage() {
  return (
    <>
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
