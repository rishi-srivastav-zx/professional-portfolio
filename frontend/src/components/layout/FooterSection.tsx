import { PROFILE } from "@/lib";
import { FooterContactForm } from "./FooterContactForm";
import { FooterBottom } from "./FooterBottom";

export function FooterSection() {
  return (
    <footer
      id="contact"
      className="footer-three-area pt-120 tw-pb-10 position-relative z-1"
    >
      <div className="container tw-container-1800-px">
        <div className="row justify-content-between pb-120">
          <div className="col-xl-5 col-lg-6">
            <div
              className="footer-three-top-left tw-me-25"
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
            >
              <div className="tw-mb-9">
                <h2 className="tw-text-15 text-white tw-char-animation">
                  Let’s build something amazing together
                </h2>
              </div>
              <div className="d-inline-flex align-items-center tw-gap-6 tw-mb-10 flex-wrap">
                <a
                  className="tw-text-2xl fw-medium text-main-600 hover-underline hover-text-white"
                  href={`mailto:${PROFILE.contact.email}`}
                >
                  {PROFILE.contact.email}
                </a>
                <span className="tw-text-2xl fw-medium text-main-600">//</span>
                <a
                  className="tw-text-2xl fw-medium text-main-600 hover-underline hover-text-white"
                  href={PROFILE.contact.phoneHref}
                >
                  {PROFILE.contact.phoneDisplay}
                </a>
              </div>
              <div className="footer-three-top-info tw-p-705 tw-rounded-lg d-flex tw-gap-6">
                <div className="footer-three-top-thumb tw-w-160-px">
                  <img
                    className="tw-rounded-lg w-100"
                    src="/assets/images/thumbs/rishi-footer-thumb.webp"
                    alt={PROFILE.fullName}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="footer-three-top-content d-flex justify-content-between flex-column">
                  <div>
                    <h3 className="tw-text-xl text-white tw-mb-2">
                      {PROFILE.fullName}
                    </h3>
                    <p className="text-white">{PROFILE.shortRole}</p>
                    <p className="text-white tw-text-sm">
                      {PROFILE.contact.location}
                    </p>
                  </div>
                  <div className="footer-three-social">
                    <ul className="d-flex align-items-center tw-gap-1">
                      <li>
                        <a
                          className="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-600 hover-text-heading"
                          href={PROFILE.contact.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="LinkedIn"
                        >
                          <i className="ph ph-linkedin-logo"></i>
                        </a>
                      </li>
                      <li>
                        <a
                          className="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-600 hover-text-heading"
                          href={PROFILE.contact.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="3D Portfolio"
                        >
                          <i className="ph ph-globe"></i>
                        </a>
                      </li>
                      <li>
                        <a
                          className="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-600 hover-text-heading"
                          href={`mailto:${PROFILE.contact.email}`}
                          aria-label="Email"
                        >
                          <i className="ph ph-envelope"></i>
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6">
            <FooterContactForm />
          </div>
        </div>
      </div>
      <FooterBottom />
      <div>
        <img
          className="position-absolute top-0 start-0 z-n1"
          src="/assets/images/shapes/footer-three-bg-shape.png"
          alt=""
          aria-hidden="true"
        />
      </div>
    </footer>
  );
}
