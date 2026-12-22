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

export default function HomePage() {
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
          <HeroBanner />
          <AboutSection />
          <ServicesMarquee />
          <ServicesSection />
          <PortfolioSection />
          <AwardsSection />
          <TestimonialsSection />
          <BrandsSection />
          <FooterSection />
        </div>
      </div>
    </>
  );
}
