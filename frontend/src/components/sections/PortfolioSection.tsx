import { PROFILE } from "@/lib";
import { PortfolioCard } from "./PortfolioCard";
import type { PortfolioCardProps } from "@/types";

const WORK_HIGHLIGHTS: PortfolioCardProps[] = [
  {
    title: "Enterprise Dashboards",
    tags: ["REACT.JS", "NEXT.JS"],
    thumb: "/assets/images/thumbs/portfolio-three-thumb1.jpg",
  },
  {
    title: "User Management Systems",
    tags: ["CRUD", "MONGODB"],
    thumb: "/assets/images/thumbs/portfolio-three-thumb2.jpg",
  },
  {
    title: "Activity Logs Dashboard",
    tags: ["FILTERING", "ANALYTICS"],
    thumb: "/assets/images/thumbs/portfolio-three-thumb3.jpg",
  },
  {
    title: "SEO & Web Optimization",
    tags: ["SCHEMA", "METADATA"],
    thumb: "/assets/images/thumbs/portfolio-three-thumb4.jpg",
  },
];

export function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="portfolio-three-area py-120 position-relative z-1"
    >
      <div className="portfolio-three-shape position-absolute top-0 z-n1">
        <h3 className="portfolio-three-shape-title">works</h3>
      </div>
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div className="portfolio-three-wrapper d-flex justify-content-between flex-wrap align-items-start position-relative z-1">
              {WORK_HIGHLIGHTS.map((project) => (
                <PortfolioCard key={project.title} {...project} />
              ))}
              <div className="about-three-counter portfolio-three-counter d-inline-block position-absolute bottom-0 start-0">
                <div className="tw-hover-btn-wrapper d-inline-block">
                  <a
                    className="tw-btn-circle tw-hover-btn-item tw-hover-btn tw-w-160-px tw-h-160-px lh-1 d-inline-flex justify-content-center align-items-center rounded-circle position-relative overflow-hidden"
                    href={PROFILE.contact.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="d-flex flex-column justify-content-center">
                      <span className="text-heading fw-bold tw-transition-3 tw-text-2xl fw-semibold">
                        View Full <br />
                        Portfolio <i className="ph ph-arrow-up-right"></i>
                      </span>
                    </span>
                    <i className="tw-btn-circle-dot bg-main-two-600"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
