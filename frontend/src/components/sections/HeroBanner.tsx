import { PROFILE } from "@/lib";
import { HeroStats } from "./HeroStats";
import { MobileSocialCurtain } from "./MobileSocialCurtain";

const SKILLS = [
  "Full Stack Development",
  "REST API Integration",
  "Admin Dashboards",
  "Auth & Authorization",
  "SEO Optimization",
];

export function HeroBanner() {
  return (
    <section className="banner-three-area">
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div className="banner-three-wrapper position-relative z-1">
              <div className="banner-three-man position-absolute start-50 translate-middle-x">
                <img
                  src="/assets/images/shapes/banner-three-man.webp"
                  alt={`${PROFILE.fullName} — ${PROFILE.shortRole}`}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <p
                className="banner-three-title h1 text-black tw-mb-30"
                aria-hidden="true"
              >
                developer
              </p>
              <div className="banner-three-wrap d-flex justify-content-between align-items-end position-relative z-1">
                <div
                  className="banner-three-left tw-rounded-lg"
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="200"
                >
                  <h1 className="banner-three-left-title tw-text-3xl tw-mb-6">
                    Hello! I&apos;m {PROFILE.fullName} <br />a software engineer
                    and full stack developer.
                  </h1>
                  <div className="banner-three-list">
                    <ul>
                      {SKILLS.map((skill) => (
                        <li
                          key={skill}
                          className="tw-text-lg fw-medium d-inline-flex align-items-center tw-gap-2 tw-mb-4"
                        >
                          <span>
                            <img
                              src="/assets/images/icons/banner-three-pluse.svg"
                              alt=""
                              aria-hidden="true"
                            />
                          </span>
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <MobileSocialCurtain />
                <div
                  className="banner-three-center text-center"
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="200"
                >
                  <h3 className="banner-three-center-title tw-text-120">
                    Building scalable, modern web applications.
                  </h3>
                  <div className="banner-three-button">
                    <a
                      className="tw-hover-btn bg-black text-white fw-bold tw-py-4 tw-px-10 d-inline-block hover-text-white text-uppercase tw-rounded-lg"
                      href={PROFILE.contact.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      view portfolio
                      <span className="tw-hover-btn-circle-dot bg-main-two-600"></span>
                    </a>
                  </div>
                </div>
                <HeroStats />
                <div className="banner-three-line-shape position-absolute start-50 translate-middle-x z-n1">
                  <img
                    src="/assets/images/shapes/banner-three-shape.png"
                    alt=""
                    aria-hidden="true"
                  />
                  <div className="banner-three-carcel-shape">
                    <div>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
