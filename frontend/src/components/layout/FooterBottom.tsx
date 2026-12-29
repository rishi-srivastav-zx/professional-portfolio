import Link from "next/link";
import { PROFILE } from "@/lib";

export function FooterBottom() {
  return (
    <>
      <div className="footer-three-border tw-px-18 tw-mb-10">
        <div className="container-fluid gx-0">
          <div className="row">
            <div className="col-xl-12">
              <div className="footer-three-middile d-flex align-items-center justify-content-between">
                <div
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="200"
                >
                  <h4 className="tw-text-2xl text-white tw-mb-2">Quick Links</h4>
                  <ul className="d-flex tw-gap-2 flex-wrap">
                    <li>
                      <Link className="tw-text-lg text-white" href="/">
                        Home,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/#about">
                        About Me,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/services">
                        Services,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/projects">
                        Projects,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/#experience">
                        Experience,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/blog">
                        Blog,
                      </Link>
                    </li>
                    <li>
                      <Link className="tw-text-lg text-white" href="/#contact">
                        Contact
                      </Link>
                    </li>
                  </ul>
                </div>
                <div
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="300"
                >
                  <a
                    className="footer-three-back-to-top tw-w-170 tw-h-170 lh-1 d-inline-flex justify-content-center align-items-center bg-main-two-600 text-white tw-text-3xl rounded-circle"
                    href="#"
                    aria-label="Back to top"
                  >
                    <i className="ph ph-arrow-up"></i>
                  </a>
                </div>
                <div
                  className="text-lg-end"
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="400"
                >
                  <h4 className="tw-text-2xl text-white tw-mb-2">
                    {PROFILE.fullName}
                  </h4>
                  <p className="tw-text-lg text-white">
                    © 2026 {PROFILE.fullName}. All rights reserved
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className="container tw-container-1800-px">
          <div className="row">
            <div className="col-xl-12">
              <div className="footer-three-bottom text-center">
                <h5 className="footer-three-bottom-title text-white text-center">
                  {PROFILE.firstName}
                </h5>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
