"use client";

import { useState, type FormEvent } from "react";
import { axiosClient } from "@/api/client/axiosClient";
import { API_ENDPOINTS } from "@/api/constants/apiEndpoints";
import { getErrorMessage } from "@/api/utils/errorHandler";

export function FooterContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);

    if (name.trim().length < 2) {
      setStatus({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (message.trim().length < 10) {
      setStatus({ type: "error", text: "Please enter a message (at least 10 characters)." });
      return;
    }

    setSubmitting(true);
    try {
      await axiosClient.post(API_ENDPOINTS.CONTACT.BASE, {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setName("");
      setEmail("");
      setMessage("");
      setStatus({
        type: "success",
        text: "Thank you! Your message has been received.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        text: getErrorMessage(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="footer-three-form"
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-delay="300"
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="row">
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <label htmlFor="contact-name" className="visually-hidden">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                className="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="First Name"
                value={name}
                disabled={submitting}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <label htmlFor="contact-email" className="visually-hidden">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                className="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="Email Address"
                value={email}
                disabled={submitting}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="col-xl-12">
            <div className="position-relative tw-mb-7">
              <label htmlFor="contact-message" className="visually-hidden">
                Message
              </label>
              <textarea
                id="contact-message"
                className="form-control bg-transparent shadow-none tw-h-196-px tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-600 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                placeholder="Message"
                value={message}
                disabled={submitting}
                onChange={(e) => setMessage(e.target.value)}
                required
              ></textarea>
            </div>
          </div>
          {status ? (
            <div className="col-xl-12 tw-mb-5">
              <p
                role={status.type === "error" ? "alert" : "status"}
                style={{
                  margin: 0,
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 500,
                  color: status.type === "success" ? "#4ade80" : "#f87171",
                  background:
                    status.type === "success"
                      ? "rgba(74, 222, 128, 0.12)"
                      : "rgba(248, 113, 113, 0.12)",
                  border: `1px solid ${status.type === "success" ? "rgba(74, 222, 128, 0.35)" : "rgba(248, 113, 113, 0.35)"}`,
                }}
              >
                {status.text}
              </p>
            </div>
          ) : null}
          <div className="col-xl-12">
            <div className="contact-button">
              <button
                type="submit"
                disabled={submitting}
                className="tw-hover-btn bg-main-600 text-heading tw-text-xl fw-bold tw-py-4 tw-px-10 d-inline-flex justify-content-center w-100 hover-text-heading hover-bg-white tw-transition-3 tw-rounded-lg"
              >
                {submitting ? "sending..." : "submit message"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
