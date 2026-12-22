"use client";

import type { FormEvent } from "react";

export function FooterContactForm() {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };

  return (
    <div
      className="footer-three-form"
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-delay="300"
    >
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <input
                type="text"
                className="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="First Name"
              />
            </div>
          </div>
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <input
                type="email"
                className="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="Email Address"
              />
            </div>
          </div>
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <textarea
                className="form-control bg-transparent shadow-none tw-h-196-px tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="Message"
              ></textarea>
            </div>
          </div>
          <div className="col-xl-12">
            <div className="contact-button">
              <button
                type="submit"
                className="tw-hover-btn bg-main-600 text-heading tw-text-xl fw-bold tw-py-4 tw-px-10 d-inline-flex justify-content-center w-100 hover-text-heading hover-bg-white tw-transition-3 tw-rounded-lg"
              >
                submit message
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
