"use client";

import Link from "next/link";
import { useState } from "react";
import { PROFILE } from "@/lib";

const SUPPORT_URL = process.env.NEXT_PUBLIC_BUY_ME_A_COFFEE_URL?.trim() || "";
const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID?.trim() || "";

export function SupportActions() {
  const [copiedField, setCopiedField] = useState<"email" | "upi" | null>(null);

  const handleCopy = async (value: string, field: "email" | "upi") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 520 }}>
      {SUPPORT_URL ? (
        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noreferrer noopener"
          className="bg-main-two-600 text-white fw-bold tw-py-4 tw-px-6 tw-rounded-md d-inline-flex align-items-center justify-content-center"
          style={{ textDecoration: "none", fontSize: 15 }}
        >
          Buy Me a Coffee →
        </a>
      ) : null}

      {UPI_ID ? (
        <button
          type="button"
          onClick={() => void handleCopy(UPI_ID, "upi")}
          className="bg-black text-white fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
          style={{ border: "none", fontSize: 14, cursor: "pointer" }}
        >
          {copiedField === "upi" ? `Copied UPI: ${UPI_ID}` : `Copy UPI ID: ${UPI_ID}`}
        </button>
      ) : null}

      {!SUPPORT_URL && !UPI_ID ? (
        <div
          style={{
            padding: "16px 20px",
            borderRadius: 12,
            border: "1px solid rgba(2, 8, 13, 0.1)",
            background: "#ffffff",
            fontSize: 14.5,
            lineHeight: 1.6,
            color: "#334155",
          }}
        >
          Direct online checkout isn&apos;t linked yet. The best way to support right now
          is to say hello, share an article, or connect for a collaboration or project.
        </div>
      ) : null}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link
          href="/contact"
          className="bg-black text-white fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
          style={{ textDecoration: "none", fontSize: 14 }}
        >
          Send a Message
        </Link>
        <button
          type="button"
          onClick={() => void handleCopy(PROFILE.contact.email, "email")}
          className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md bg-transparent"
          style={{ fontSize: 14, cursor: "pointer" }}
        >
          {copiedField === "email" ? "Email Copied!" : "Copy Email"}
        </button>
        <a
          href={PROFILE.contact.linkedinUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="border border-dark text-dark fw-semibold tw-py-3 tw-px-6 tw-rounded-md"
          style={{ textDecoration: "none", fontSize: 14 }}
        >
          Connect on LinkedIn
        </a>
      </div>
    </div>
  );
}
