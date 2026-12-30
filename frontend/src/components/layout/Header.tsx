import Link from "next/link";
import { PROFILE } from "@/lib";
import { BrandLogo } from "@/components/shared";
import { HangingCoffeeMug } from "@/components/buy-me-coffee";
import { DesktopMenu } from "./DesktopMenu";

export function Header() {
  return (
    <header className="header header-two header-three tw-transition-all tw-z-99 position-relative">
      <div className="container tw-container-1800-px">
        <nav
          className="d-flex align-items-center justify-content-between position-relative"
          aria-label="Primary"
        >
          {/* Logo Start */}
          <div className="header-three-logo tw-rounded-md">
            <Link href="/" className="link" aria-label={PROFILE.fullName}>
              <BrandLogo className="max-w-200-px" />
            </Link>
          </div>
          {/* Logo End */}

          {/* Social Start */}
          <div className="header-three-social d-none d-lg-block">
            <ul className="d-flex tw-gap-205">
              <li>
                <a
                  className="tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center text-heading tw-text-xl tw-rounded-md"
                  href={PROFILE.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn Profile"
                >
                  <i className="ph-bold ph-linkedin-logo"></i>
                </a>
              </li>
              <li>
                <a
                  className="tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center text-heading tw-text-xl tw-rounded-md"
                  href={PROFILE.contact.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="3D Portfolio Website"
                >
                  <i className="ph-bold ph-globe"></i>
                </a>
              </li>
              <li>
                <a
                  className="tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center text-heading tw-text-xl tw-rounded-md"
                  href={`mailto:${PROFILE.contact.email}`}
                  aria-label="Email Rishi Srivastav"
                >
                  <i className="ph-bold ph-envelope"></i>
                </a>
              </li>
              <li>
                <a
                  className="tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center text-heading tw-text-xl tw-rounded-md"
                  href={PROFILE.contact.phoneHref}
                  aria-label="Call Rishi Srivastav"
                >
                  <i className="ph-bold ph-phone"></i>
                </a>
              </li>
            </ul>
          </div>
          {/* Social End */}

          {/* Desktop Menu (used by mobile offcanvas) */}
          <DesktopMenu />

          {/* Header Right Start */}
          <div className="header-right d-flex align-items-center tw-gap-4">
            <div className="d-none d-md-flex align-items-center tw-gap-3">
              <Link
                href="/about"
                className="text-heading fw-semibold text-uppercase tw-text-sm tw-px-4 tw-py-3 tw-rounded-md hover-text-main-two-600 tw-transition-3"
                style={{ letterSpacing: "0.04em", textDecoration: "none" }}
              >
                About
              </Link>
              <Link
                href="/services"
                className="text-heading fw-semibold text-uppercase tw-text-sm tw-px-4 tw-py-3 tw-rounded-md hover-text-main-two-600 tw-transition-3"
                style={{ letterSpacing: "0.04em", textDecoration: "none" }}
              >
                Services
              </Link>
              <Link
                href="/projects"
                className="text-heading fw-semibold text-uppercase tw-text-sm tw-px-4 tw-py-3 tw-rounded-md hover-text-main-two-600 tw-transition-3"
                style={{ letterSpacing: "0.04em", textDecoration: "none" }}
              >
                Projects
              </Link>
              <Link
                href="/blog"
                className="text-heading fw-semibold text-uppercase tw-text-sm tw-px-4 tw-py-3 tw-rounded-md hover-text-main-two-600 tw-transition-3"
                style={{ letterSpacing: "0.04em", textDecoration: "none" }}
              >
                Blog
              </Link>
            </div>

            <Link
              href="/contact"
              className="mobile-header-contact d-inline-flex d-md-none"
            >
              Contact Me
            </Link>

            <div className="header-three-menu">
              <button
                className="tw-offcanvas-open-btn tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center tw-transition-3 tw-rounded-md"
                aria-label="Open menu"
              >
                <span>
                  <img
                    className="tw-transition-3"
                    src="/assets/images/icons/header-three-toggle.svg"
                    alt=""
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>

            <div className="header-three-button d-none d-md-block">
              <Link
                className="tw-hover-btn bg-black text-white fw-bold tw-py-4 tw-px-10 d-inline-block hover-text-white text-uppercase tw-rounded-md"
                href="/contact"
              >
                contact me
                <span className="tw-hover-btn-circle-dot bg-main-two-600"></span>
              </Link>
            </div>
          </div>
          {/* Header Right End */}
        </nav>
      </div>
      <HangingCoffeeMug />
    </header>
  );
}
