"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROFILE } from "@/lib";
import "./buy-me-coffee.css";

function CoffeeCupIcon() {
  return (
    <svg
      className="bmc-cup-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Animated steam wisps */}
      <path className="bmc-steam bmc-steam-1" d="M8.5 6.5c0-1.1.9-1.5.9-2.5" />
      <path className="bmc-steam bmc-steam-2" d="M11.8 6c0-1.2.9-1.7.9-2.8" />
      <path className="bmc-steam bmc-steam-3" d="M15 6.5c0-1.1.8-1.5.8-2.5" />
      {/* Cup body & handle */}
      <path d="M5 9.5h11.5v5.5a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5V9.5Z" />
      <path d="M16.5 11h1.5a2.25 2.25 0 0 1 0 4.5h-1.5" />
      {/* Saucer */}
      <path d="M4.5 21.2h12.5" />
    </svg>
  );
}

const SUPPORT_URL = process.env.NEXT_PUBLIC_BUY_ME_A_COFFEE_URL?.trim() || "";

export function BuyMeCoffeeButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // When a live Buy Me a Coffee URL is configured, link straight to it.
  if (SUPPORT_URL) {
    return (
      <div className="bmc-wrap">
        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noreferrer noopener"
          className="bmc-btn"
          aria-label="Buy me a coffee"
        >
          <CoffeeCupIcon />
        </a>
        <span className="bmc-tooltip" role="tooltip">
          Buy me a coffee
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="bmc-wrap">
        <button
          type="button"
          className="bmc-btn"
          onClick={() => setOpen(true)}
          aria-label="Buy me a coffee"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <CoffeeCupIcon />
        </button>
        <span className="bmc-tooltip" role="tooltip">
          Buy me a coffee
        </span>
      </div>

      {open ? (
        <div
          className="bmc-popover"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bmc-modal-title"
          onClick={() => setOpen(false)}
        >
          <div className="bmc-card" onClick={(e) => e.stopPropagation()}>
            <div className="bmc-card-head">
              <span className="bmc-card-badge">
                <CoffeeCupIcon />
                Support My Work
              </span>
              <button
                type="button"
                className="bmc-close"
                aria-label="Close dialog"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
            <h2 id="bmc-modal-title" className="bmc-card-title">
              Buy me a coffee
            </h2>
            <p className="bmc-card-text">
              Enjoyed a project, guide, or article? You can say thanks by
              reaching out or supporting future open writing and builds.
            </p>
            <div className="bmc-card-actions">
              <Link
                href="/contact"
                className="bmc-action-primary"
                onClick={() => setOpen(false)}
              >
                Say Hello &amp; Connect
              </Link>
              <button
                type="button"
                className="bmc-action-secondary"
                onClick={() => void handleCopyEmail()}
              >
                {copied ? "Email copied!" : `Copy ${PROFILE.contact.email}`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
