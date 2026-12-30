"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/lib";
import { contactService } from "@/api/services/contact/contact.service";
import { getErrorMessage } from "@/api/utils/errorHandler";
import {
  COFFEE_OPTIONS,
  UPI_CONFIG,
  buildUpiDeepLink,
} from "./coffeeConfig";
import "./buy-me-coffee-page.css";

type Stage = "intro" | "pick" | "pay" | "thanks";

const INTRO_DURATION_MS = 3800;

function SignatureCoffeeIllustration({
  tapped,
  onTap,
  size = "lg",
}: {
  tapped: boolean;
  onTap: () => void;
  size?: "lg" | "md";
}) {
  return (
    <svg
      className={`bmce-sig-cup${size === "md" ? " is-md" : ""}${tapped ? " is-tapped" : ""}`}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Cute minimal monochrome coffee cup illustration"
      onClick={onTap}
    >
      <defs>
        <linearGradient id="bmce-cup-fill" x1="56" y1="88" x2="152" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f4f4f5" />
          <stop offset="100%" stopColor="#e4e4e7" />
        </linearGradient>
      </defs>

      {/* Tiny decorative monochrome stars */}
      <path
        className="bmce-star"
        d="M42 64 L44.2 70.2 L50.4 72.4 L44.2 74.6 L42 80.8 L39.8 74.6 L33.6 72.4 L39.8 70.2 Z"
        fill="#02080d"
      />
      <path
        className="bmce-star bmce-star-2"
        d="M178 78 L179.6 82.6 L184.2 84.2 L179.6 85.8 L178 90.4 L176.4 85.8 L171.8 84.2 L176.4 82.6 Z"
        fill="#52525b"
      />
      <circle className="bmce-star bmce-star-3" cx="164" cy="54" r="2.6" fill="#71717a" />

      {/* Soft rising steam */}
      <path
        className="bmce-sig-steam"
        d="M90 74 C86 62, 96 54, 91 42"
        stroke="#52525b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        className="bmce-sig-steam bmce-sig-steam-2"
        d="M110 68 C106 56, 116 48, 111 35"
        stroke="#27272a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        className="bmce-sig-steam bmce-sig-steam-3"
        d="M130 74 C126 62, 136 54, 131 42"
        stroke="#71717a"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Minimal grounded saucer */}
      <ellipse
        cx="110"
        cy="179"
        rx="68"
        ry="12"
        fill="#fafafa"
        stroke="#02080d"
        strokeWidth="2.2"
      />
      <ellipse cx="110" cy="179" rx="44" ry="5.8" stroke="#a1a1aa" strokeWidth="1.2" />

      {/* Handle */}
      <path
        d="M153 108 C184 104, 186 151, 149 151"
        stroke="#02080d"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M153 108 C184 104, 186 151, 149 151"
        stroke="#f4f4f5"
        strokeWidth="7.4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Rounded ceramic body */}
      <path
        d="M58 92
           C58 92, 55.5 130, 62 154
           C67.5 173, 85 180, 110 180
           C135 180, 152.5 173, 158 154
           C164.5 130, 162 92, 162 92 Z"
        fill="url(#bmce-cup-fill)"
        stroke="#02080d"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Soft ceramic highlight */}
      <path
        d="M72 112 C70.5 128, 72 142, 75.5 153"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.88"
      />

      {/* Top rim */}
      <ellipse
        cx="110"
        cy="92"
        rx="52"
        ry="15.5"
        fill="#ffffff"
        stroke="#02080d"
        strokeWidth="2.4"
      />
      {/* Coffee surface */}
      <ellipse cx="110" cy="92" rx="42" ry="11.5" fill="#18181b" />
      <path
        d="M84 92 Q99 86 113 91 Q124 95 136 90"
        stroke="#71717a"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.65"
      />

      {/* Subtle blush */}
      <ellipse cx="83" cy="141" rx="7" ry="3.6" fill="#d4d4d8" />
      <ellipse cx="137" cy="141" rx="7" ry="3.6" fill="#d4d4d8" />

      {/* Expressive tiny eyes */}
      <g className="bmce-sig-eye">
        <circle cx="94" cy="130" r="4.8" fill="#02080d" />
        <circle cx="92.3" cy="128.2" r="1.6" fill="#ffffff" />
        <circle cx="126" cy="130" r="4.8" fill="#02080d" />
        <circle cx="124.3" cy="128.2" r="1.6" fill="#ffffff" />
      </g>

      {/* Calm little smile */}
      <path
        d="M102 142 Q110 149 118 142"
        stroke="#02080d"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function MiniThankYouMug() {
  return (
    <svg
      className="bmce-thanks-mug"
      width="74"
      height="74"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        className="bmce-sig-steam"
        d="M22 14 C20 10, 24 7, 22 3"
        stroke="#52525b"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        className="bmce-sig-steam bmce-sig-steam-2"
        d="M30 12 C28 8, 32 5, 30 1"
        stroke="#27272a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        className="bmce-sig-steam bmce-sig-steam-3"
        d="M38 14 C36 10, 40 7, 38 3"
        stroke="#71717a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M45 27 C55 26, 56 44, 43.5 44"
        stroke="#02080d"
        strokeWidth="4.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M45 27 C55 26, 56 44, 43.5 44"
        stroke="#f4f4f5"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12 20 C12 20, 11 36, 13.5 44 C15.8 51, 21.8 54.5, 29.5 54.5 C37.2 54.5, 43.2 51, 45.5 44 C48 36, 47 20, 47 20 Z"
        fill="#ffffff"
        stroke="#02080d"
        strokeWidth="1.7"
      />
      <ellipse cx="29.5" cy="20" rx="17.5" ry="5.6" fill="#fafafa" stroke="#02080d" strokeWidth="1.7" />
      <ellipse cx="29.5" cy="20" rx="13.8" ry="4.1" fill="#18181b" />
      <path d="M22.5 34.5 Q25 31.2 27.5 34.5" stroke="#02080d" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M31.5 34.5 Q34 31.2 36.5 34.5" stroke="#02080d" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M26.2 40.5 Q29.5 44.2 32.8 40.5" stroke="#02080d" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const CELEBRATION_SPARKLES = [
  { id: 1, x: "-140px", y: "-80px", delay: "0.05s", symbol: "✦", size: "18px" },
  { id: 2, x: "-95px", y: "-120px", delay: "0.12s", symbol: "●", size: "8px" },
  { id: 3, x: "-40px", y: "-135px", delay: "0.08s", symbol: "✧", size: "15px" },
  { id: 4, x: "45px", y: "-132px", delay: "0.15s", symbol: "✦", size: "17px" },
  { id: 5, x: "105px", y: "-105px", delay: "0.06s", symbol: "●", size: "9px" },
  { id: 6, x: "148px", y: "-68px", delay: "0.18s", symbol: "✧", size: "16px" },
  { id: 7, x: "-165px", y: "-12px", delay: "0.2s", symbol: "●", size: "7px" },
  { id: 8, x: "168px", y: "-8px", delay: "0.14s", symbol: "●", size: "8px" },
  { id: 9, x: "-120px", y: "38px", delay: "0.22s", symbol: "✧", size: "13px" },
  { id: 10, x: "128px", y: "32px", delay: "0.1s", symbol: "✦", size: "14px" },
] as const;

export function BuyMeCoffeePageView() {
  const [stage, setStage] = useState<Stage>("intro");
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(59);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [cupTapped, setCupTapped] = useState(false);
  const [amountError, setAmountError] = useState(false);
  const [showVerifyForm, setShowVerifyForm] = useState(false);
  const [payerName, setPayerName] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [submittingVerify, setSubmittingVerify] = useState(false);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const payerNameRef = useRef<HTMLInputElement | null>(null);
  const introTimerRef = useRef<number | null>(null);

  const numericCustom = Number(customAmount);
  const activeAmount =
    selectedPreset === "custom"
      ? Number.isFinite(numericCustom) && numericCustom > 0
        ? Math.round(numericCustom)
        : 0
      : selectedPreset;

  const activeOption =
    selectedPreset === "custom"
      ? null
      : COFFEE_OPTIONS.find((opt) => opt.amount === selectedPreset) ?? null;

  const upiDeepLink = buildUpiDeepLink(activeAmount);

  const clearIntroTimer = () => {
    if (introTimerRef.current !== null) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
  };

  const goToStage = (next: Stage) => {
    clearIntroTimer();
    setAmountError(false);
    setVerifyError("");
    if (next !== "pay") {
      setShowVerifyForm(false);
    }
    setStage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Automatically reveal Step 01 after the intro animation plays for a short time
  useEffect(() => {
    if (stage !== "intro") return;

    introTimerRef.current = window.setTimeout(() => {
      setStage("pick");
    }, INTRO_DURATION_MS);

    return () => clearIntroTimer();
  }, [stage]);

  const triggerCupTap = () => {
    setCupTapped(false);
    window.requestAnimationFrame(() => setCupTapped(true));
    window.setTimeout(() => setCupTapped(false), 500);
  };

  const handleContinueToUpi = () => {
    if (activeAmount <= 0) {
      setAmountError(true);
      customInputRef.current?.focus();
      return;
    }
    triggerCupTap();
    goToStage("pay");
  };

  const handleConfirmPaid = () => {
    setVerifyError("");
    setShowVerifyForm(true);
    window.setTimeout(() => {
      payerNameRef.current?.focus();
    }, 120);
  };

  const handleSubmitVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = payerName.trim();
    const trimmedPhone = payerPhone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, "");

    if (trimmedName.length < 2) {
      setVerifyError("Please enter your name (at least 2 characters).");
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setVerifyError("Please enter a valid mobile number (10–15 digits).");
      return;
    }

    setVerifyError("");
    setSubmittingVerify(true);
    try {
      await contactService.submitPaymentLead({
        name: trimmedName,
        phone: trimmedPhone,
        amount: activeAmount,
        upiId: UPI_CONFIG.upiId || undefined,
      });
      goToStage("thanks");
    } catch (err) {
      setVerifyError(getErrorMessage(err));
    } finally {
      setSubmittingVerify(false);
    }
  };

  const handleCopyUpi = async () => {
    if (!UPI_CONFIG.upiId) return;
    try {
      await navigator.clipboard.writeText(UPI_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2200);
    } catch {
      setCopiedUpi(false);
    }
  };

  const stepIndex = stage === "pick" ? 0 : stage === "pay" ? 1 : stage === "thanks" ? 2 : -1;

  return (
    <main className="bmce-page">
      <div className="bmce-container">
        {/* Top bar: Breadcrumb + interactive step progress */}
        <div className="bmce-topbar">
          <nav className="bmce-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Buy Me a Coffee</span>
          </nav>

          {stage !== "intro" ? (
            <nav className="bmce-stepper" aria-label="Coffee flow progress">
              <button
                type="button"
                className={`bmce-stepper-item${stage === "pick" ? " is-current" : ""}${stepIndex > 0 ? " is-done" : ""}`}
                onClick={() => goToStage("pick")}
              >
                <span className="bmce-stepper-dot">{stepIndex > 0 ? "✓" : "1"}</span>
                <span>Treat</span>
              </button>
              <span className={`bmce-stepper-line${stepIndex >= 1 ? " is-filled" : ""}`} aria-hidden="true" />
              <button
                type="button"
                className={`bmce-stepper-item${stage === "pay" ? " is-current" : ""}${stepIndex > 1 ? " is-done" : ""}`}
                onClick={() => {
                  if (activeAmount > 0) goToStage("pay");
                }}
                disabled={activeAmount <= 0}
              >
                <span className="bmce-stepper-dot">{stepIndex > 1 ? "✓" : "2"}</span>
                <span>UPI</span>
              </button>
              <span className={`bmce-stepper-line${stepIndex >= 2 ? " is-filled" : ""}`} aria-hidden="true" />
              <span className={`bmce-stepper-item${stage === "thanks" ? " is-current" : ""}`}>
                <span className="bmce-stepper-dot">3</span>
                <span>Thanks</span>
              </span>
            </nav>
          ) : null}
        </div>

        {/* STAGE 0: INTRO HERO (plays briefly with animation, then transitions to Step 01) */}
        {stage === "intro" ? (
          <section key="intro" className="bmce-stage bmce-hero" aria-label="Welcome">
            <div className="bmce-hero-grid">
              <div>
                <p className="bmce-label bmce-anim-item" style={{ animationDelay: "0.05s" }}>
                  A LITTLE SOMETHING FOR THE CREATOR
                </p>
                <h1 className="bmce-h1 bmce-anim-item" style={{ animationDelay: "0.14s" }}>
                  Hey, glad you stopped by.
                </h1>
                <h2 className="bmce-h2-sub bmce-anim-item" style={{ animationDelay: "0.24s" }}>
                  I hope you enjoyed my little corner of the internet.
                </h2>
                <p className="bmce-lead bmce-anim-item" style={{ animationDelay: "0.34s" }}>
                  A lot of thought, creativity and countless little details go
                  into building things like this. If you liked the design,
                  enjoyed exploring my projects, or simply appreciate what I do,
                  you can support my next creative adventure with a little coffee.
                </p>
                <div className="bmce-hero-actions bmce-anim-item" style={{ animationDelay: "0.44s" }}>
                  <button
                    type="button"
                    className="bmce-btn-primary"
                    onClick={() => goToStage("pick")}
                  >
                    Buy me a coffee →
                  </button>
                  <Link href="/" className="bmce-btn-ghost">
                    Just looking around? That&apos;s lovely too.
                  </Link>
                </div>

                {/* Subtle progress line indicating auto-transition to Step 01 */}
                <div className="bmce-intro-timer bmce-anim-item" style={{ animationDelay: "0.52s" }} aria-hidden="true">
                  <span
                    className="bmce-intro-timer-bar"
                    style={{ animationDuration: `${INTRO_DURATION_MS}ms` }}
                  />
                </div>
              </div>

              <div className="bmce-illu-stage bmce-anim-cup">
                <SignatureCoffeeIllustration
                  tapped={cupTapped}
                  onTap={triggerCupTap}
                />
                <span className="bmce-cup-hint">Tap the cup</span>
              </div>
            </div>
          </section>
        ) : null}

        {/* STAGE 1: PICK YOUR LITTLE TREAT */}
        {stage === "pick" ? (
          <section key="pick" className="bmce-stage bmce-section" aria-label="Pick your coffee amount">
            <div className="bmce-pick-layout">
              <div className="bmce-pick-main">
                <div className="bmce-section-head bmce-anim-item" style={{ animationDelay: "0.04s" }}>
                  <p className="bmce-label">STEP 01</p>
                  <h2 className="bmce-h2">Pick your little treat.</h2>
                  <p className="bmce-section-desc">
                    Choose an amount below — or type your own.
                  </p>
                </div>

                <div className="bmce-rows" role="radiogroup" aria-label="Coffee amount">
                  {COFFEE_OPTIONS.map((option, idx) => {
                    const active = selectedPreset === option.amount;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`bmce-row bmce-anim-item${active ? " is-active" : ""}`}
                        style={{ animationDelay: `${0.08 + idx * 0.055}s` }}
                        onClick={() => {
                          setSelectedPreset(option.amount);
                          setAmountError(false);
                          triggerCupTap();
                        }}
                      >
                        <span className="bmce-row-amount">₹{option.amount}</span>
                        <span>
                          <span className="bmce-row-title">{option.label}</span>
                          <span className="bmce-row-detail">{option.detail}</span>
                        </span>
                        <span className="bmce-row-mark">
                          {active ? (
                            <span className="bmce-sparkle-pop" aria-hidden="true">
                              ✦
                            </span>
                          ) : null}
                          <span className="bmce-check-dot" aria-hidden="true">
                            {active ? "✓" : ""}
                          </span>
                        </span>
                      </button>
                    );
                  })}

                  <div
                    className={`bmce-custom-row bmce-anim-item${
                      selectedPreset === "custom" ? " is-active" : ""
                    }${amountError ? " is-error" : ""}`}
                    style={{ animationDelay: "0.32s" }}
                    onClick={() => {
                      setSelectedPreset("custom");
                      customInputRef.current?.focus();
                    }}
                  >
                    <span className="bmce-row-amount">Custom</span>
                    <div className="bmce-custom-input-wrap">
                      <label htmlFor="bmce-custom-amount" className="visually-hidden">
                        Custom amount in INR
                      </label>
                      <span className="bmce-custom-prefix" aria-hidden="true">
                        ₹
                      </span>
                      <input
                        ref={customInputRef}
                        id="bmce-custom-amount"
                        type="number"
                        min={1}
                        inputMode="numeric"
                        className="bmce-custom-input"
                        placeholder="Enter amount"
                        value={customAmount}
                        onFocus={() => {
                          setSelectedPreset("custom");
                          setAmountError(false);
                        }}
                        onChange={(e) => {
                          setSelectedPreset("custom");
                          setAmountError(false);
                          setCustomAmount(e.target.value);
                        }}
                      />
                    </div>
                    <span className="bmce-row-mark">
                      {selectedPreset === "custom" ? (
                        <span className="bmce-sparkle-pop" aria-hidden="true">
                          ✦
                        </span>
                      ) : null}
                      <span className="bmce-check-dot" aria-hidden="true">
                        {selectedPreset === "custom" ? "✓" : ""}
                      </span>
                    </span>
                  </div>
                </div>

                {amountError ? (
                  <p className="bmce-error-msg" role="alert">
                    Please enter an amount greater than ₹0 to continue.
                  </p>
                ) : null}
              </div>

              {/* Interactive live summary card filling the right column */}
              <aside className="bmce-live-card bmce-anim-item" style={{ animationDelay: "0.2s" }}>
                <div className="bmce-live-cup-wrap">
                  <SignatureCoffeeIllustration
                    tapped={cupTapped}
                    onTap={triggerCupTap}
                    size="md"
                  />
                </div>
                <div className="bmce-live-amount" key={activeAmount}>
                  {activeAmount > 0 ? `₹${activeAmount}` : "₹—"}
                </div>
                <p className="bmce-live-title">
                  {activeOption
                    ? activeOption.label
                    : activeAmount > 0
                    ? "Your custom treat"
                    : "Choose your amount"}
                </p>
                <p className="bmce-live-desc">
                  {activeOption
                    ? activeOption.detail
                    : "Every bit of encouragement keeps the coffee warm and ideas flowing."}
                </p>
                <button
                  type="button"
                  className="bmce-btn-primary bmce-btn-full"
                  onClick={handleContinueToUpi}
                >
                  Continue to UPI →
                </button>
                <button
                  type="button"
                  className="bmce-btn-link-subtle"
                  onClick={() => goToStage("intro")}
                >
                  Replay welcome
                </button>
              </aside>
            </div>
          </section>
        ) : null}

        {/* STAGE 2: UPI PAYMENT EXPERIENCE (only shown after clicking Continue to UPI) */}
        {stage === "pay" ? (
          <section key="pay" className="bmce-stage bmce-section" aria-label="UPI payment details">
            <div className="bmce-section-head bmce-anim-item" style={{ animationDelay: "0.04s" }}>
              <p className="bmce-label">STEP 02</p>
              <h2 className="bmce-h2">Ready to make my day?</h2>
              <p className="bmce-section-desc">
                Scan, sip and send a little happiness.
              </p>
            </div>

            <div className="bmce-pay-grid">
              <div className="bmce-qr-frame bmce-anim-item" style={{ animationDelay: "0.12s" }}>
                <div className="bmce-qr-inner">
                  <span className="bmce-corner bmce-corner-tl" aria-hidden="true" />
                  <span className="bmce-corner bmce-corner-tr" aria-hidden="true" />
                  <span className="bmce-corner bmce-corner-bl" aria-hidden="true" />
                  <span className="bmce-corner bmce-corner-br" aria-hidden="true" />

                  {UPI_CONFIG.qrImageUrl ? (
                    <img
                      src={UPI_CONFIG.qrImageUrl}
                      alt={`UPI QR code for ${UPI_CONFIG.payeeName}`}
                      className="bmce-qr-img"
                      width={300}
                      height={300}
                    />
                  ) : (
                    <div className="bmce-qr-placeholder">
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
                      </svg>
                      <p className="bmce-qr-placeholder-title">
                        UPI QR coming soon
                      </p>
                      <p className="bmce-qr-placeholder-note">
                        Static placeholder — real QR image will be placed here via{" "}
                        <code>NEXT_PUBLIC_UPI_QR_IMAGE</code>.
                      </p>
                    </div>
                  )}
                </div>

                <div className="bmce-qr-badge">
                  <span>Selected amount</span>
                  <strong>₹{activeAmount}</strong>
                </div>
              </div>

              <div className="bmce-pay-details bmce-anim-item" style={{ animationDelay: "0.2s" }}>
                <div className="bmce-upi-box">
                  <div>
                    <span className="bmce-upi-meta-label">UPI ID</span>
                    <span className="bmce-upi-id">
                      {UPI_CONFIG.upiId || "Not configured yet"}
                    </span>
                  </div>
                  {UPI_CONFIG.upiId ? (
                    <button
                      type="button"
                      className={`bmce-btn-outline${copiedUpi ? " is-copied" : ""}`}
                      onClick={() => void handleCopyUpi()}
                    >
                      {copiedUpi ? "Copied ✓" : "Copy UPI ID"}
                    </button>
                  ) : null}
                </div>

                {!showVerifyForm ? (
                  <>
                    <ol className="bmce-steps">
                      <li>
                        <span className="bmce-step-num">01</span>
                        <span>Open any UPI app (Google Pay, PhonePe, Paytm, or BHIM).</span>
                      </li>
                      <li>
                        <span className="bmce-step-num">02</span>
                        <span>Scan the QR code on the left or paste the UPI ID.</span>
                      </li>
                      <li>
                        <span className="bmce-step-num">03</span>
                        <span>
                          Confirm <strong>₹{activeAmount}</strong> and send directly through your UPI app.
                        </span>
                      </li>
                      <li>
                        <span className="bmce-step-num">04</span>
                        <span>Once done, tap <strong>&ldquo;I&apos;ve paid&rdquo;</strong> below!</span>
                      </li>
                    </ol>

                    <div className="bmce-pay-actions">
                      <button
                        type="button"
                        className="bmce-btn-primary"
                        onClick={handleConfirmPaid}
                      >
                        I&apos;ve paid (₹{activeAmount}) ✓
                      </button>
                      {upiDeepLink ? (
                        <a href={upiDeepLink} className="bmce-btn-outline">
                          Open in UPI App →
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="bmce-btn-outline"
                        onClick={() => goToStage("pick")}
                      >
                        ← Change amount
                      </button>
                      <Link href="/contact" className="bmce-btn-ghost bmce-pay-contact-link">
                        Prefer saying hello? Contact me
                      </Link>
                    </div>
                  </>
                ) : (
                  <form
                    className="bmce-verify-card"
                    onSubmit={(e) => void handleSubmitVerification(e)}
                    noValidate
                  >
                    <div className="bmce-verify-head">
                      <span className="bmce-label">QUICK VERIFICATION</span>
                      <h3 className="bmce-verify-title">Verify your payment</h3>
                      <p className="bmce-verify-desc">
                        Share your name and number so I can verify your{" "}
                        <strong>₹{activeAmount}</strong> UPI payment and thank you personally.
                      </p>
                    </div>

                    <div className="bmce-verify-fields">
                      <div className="bmce-field">
                        <label htmlFor="bmce-payer-name" className="bmce-field-label">
                          Your Name
                        </label>
                        <input
                          ref={payerNameRef}
                          id="bmce-payer-name"
                          type="text"
                          autoComplete="name"
                          className="bmce-field-input"
                          placeholder="e.g. Aarav Sharma"
                          value={payerName}
                          onChange={(e) => {
                            setPayerName(e.target.value);
                            if (verifyError) setVerifyError("");
                          }}
                          required
                        />
                      </div>

                      <div className="bmce-field">
                        <label htmlFor="bmce-payer-phone" className="bmce-field-label">
                          Mobile Number
                        </label>
                        <input
                          id="bmce-payer-phone"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          className="bmce-field-input"
                          placeholder="e.g. +91 98765 43210"
                          value={payerPhone}
                          onChange={(e) => {
                            setPayerPhone(e.target.value);
                            if (verifyError) setVerifyError("");
                          }}
                          required
                        />
                      </div>
                    </div>

                    {verifyError ? (
                      <p className="bmce-error-msg" role="alert">
                        {verifyError}
                      </p>
                    ) : null}

                    <div className="bmce-pay-actions">
                      <button
                        type="submit"
                        className="bmce-btn-primary"
                        disabled={submittingVerify}
                      >
                        {submittingVerify ? "Saving..." : "Verify & Confirm →"}
                      </button>
                      <button
                        type="button"
                        className="bmce-btn-outline"
                        disabled={submittingVerify}
                        onClick={() => {
                          setShowVerifyForm(false);
                          setVerifyError("");
                        }}
                      >
                        ← Back
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* STAGE 3: THANK YOU (only shown after user confirms payment) */}
        {stage === "thanks" ? (
          <section key="thanks" className="bmce-stage bmce-thanks" aria-label="Thank you">
            <div className="bmce-thanks-inner">
              <div className="bmce-celebration-wrap">
                {CELEBRATION_SPARKLES.map((sp) => (
                  <span
                    key={sp.id}
                    className="bmce-confetti"
                    aria-hidden="true"
                    style={
                      {
                        "--tx": sp.x,
                        "--ty": sp.y,
                        animationDelay: sp.delay,
                        fontSize: sp.size,
                      } as React.CSSProperties
                    }
                  >
                    {sp.symbol}
                  </span>
                ))}
                <MiniThankYouMug />
              </div>

              <p className="bmce-label bmce-anim-item" style={{ animationDelay: "0.08s" }}>
                PAYMENT CONFIRMED
              </p>
              <h2 className="bmce-h1 bmce-thanks-heading bmce-anim-item" style={{ animationDelay: "0.16s" }}>
                You&apos;re the sweetest. Seriously.
              </h2>
              <p className="bmce-thanks-text bmce-anim-item" style={{ animationDelay: "0.26s" }}>
                {activeAmount > 0 ? (
                  <>
                    Thank you so much{payerName.trim() ? `, ${payerName.trim()}` : ""}, for the{" "}
                    <strong>₹{activeAmount}</strong> coffee!{" "}
                  </>
                ) : null}
                Whether you bought me a coffee, explored my projects, or just
                spent a few minutes here, thank you. Every little bit of
                encouragement keeps me curious, creative and excited to build
                what&apos;s next.
              </p>
              <p className="bmce-signature bmce-anim-item" style={{ animationDelay: "0.34s" }}>
                Made with curiosity, creativity &amp; a little caffeine. ☕
              </p>
              <div className="bmce-thanks-actions bmce-anim-item" style={{ animationDelay: "0.42s" }}>
                <Link href="/" className="bmce-btn-primary">
                  ← Back to {PROFILE.firstName}&apos;s Portfolio
                </Link>
                <button
                  type="button"
                  className="bmce-btn-outline"
                  onClick={() => goToStage("pick")}
                >
                  Send another coffee
                </button>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
