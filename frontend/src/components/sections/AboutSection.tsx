import { PROFILE } from "@/lib";
import { HandwrittenSignature } from "@/components/rishi-srivastav-signature/src/components/HandwrittenSignature";
import { AboutCounters } from "./AboutCounters";

export function AboutSection() {
  return (
    <section id="about" className="about-three-area py-120 position-relative z-1">
      <div className="container tw-container-1800-px">
        <div className="about-three-top position-relative z-1">
          <div className="row justify-content-center tw-mb-21">
            <div className="col-xl-9">
              <div className="text-center">
                <h2 className="about-three-title text-heading tw-text-15 tw-itm-title tw-itm-anim">
                  Turning complex business requirements into scalable,
                  high-performance, and production-ready web applications with
                  clean architecture.
                </h2>
              </div>
            </div>
          </div>
          <div className="row align-items-start">
            <div className="col-xl-6">
              <div
                className="d-flex align-items-start justify-content-center w-100"
                style={{
                  padding: "48px 16px 24px",
                }}
                data-aos="fade-up"
                data-aos-duration="1000"
                data-aos-delay="200"
              >
                <div style={{ width: "100%", maxWidth: "560px" }}>
                  <HandwrittenSignature
                    showCaption={true}
                    caption="PERSONAL SIGNATURE"
                    inkColor="#02080D"
                    accentColor="#FF5100"
                    showAccentStroke={true}
                    loop={true}
                    pauseBeforeRedrawMs={8500}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6">
              <div
                className="about-three-right"
                data-aos="fade-up"
                data-aos-duration="1000"
                data-aos-delay="300"
              >
                <div>
                  {PROFILE.summary.map((paragraph, index) => (
                    <p key={index} className="tw-text-xl tw-mb-10">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="about-three-counter d-inline-block">
                  <div className="tw-hover-btn-wrapper d-inline-block">
                    <a
                      className="tw-btn-circle tw-hover-btn-item tw-hover-btn tw-w-160-px tw-h-160-px lh-1 d-inline-flex justify-content-center align-items-center rounded-circle position-relative overflow-hidden border border-1 border-neutral-200"
                      style={{ width: "300px", height: "300px" }}
                      href="#experience"
                    >
                      <span className="d-flex flex-column justify-content-center">
                        <span
                          className="tw-btn-circle-icon text-heading tw-text-8 tw-transition-3 font-heading fw-medium"
                          style={{ fontSize: "130px" }}
                        >
                          1 yr
                        </span>
                        <span
                          className="text-heading fw-bold text-center tw-transition-3 tw-text-2xl fw-medium"
                          style={{ fontSize: "1.35rem" }}
                        >
                          Full Stack Engineer
                        </span>
                      </span>
                      <i className="tw-btn-circle-dot bg-main-two-600"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <AboutCounters />
        </div>
      </div>
      <div>
        <img
          className="about-three-shape position-absolute start-0 w-100"
          src="/assets/images/shapes/about-three-shape.png"
          alt=""
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
