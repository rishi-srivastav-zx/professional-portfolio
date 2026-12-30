import {useMemo, useRef, useState, type ChangeEvent} from 'react';
import {ArrowDown, ArrowLeft, Check, Copy, ExternalLink, Maximize2, QrCode} from 'lucide-react';
import {
  COFFEE_TIERS,
  SUPPORTED_UPI_APPS,
  UPI_CONFIG,
  buildUpiDeepLink,
  formatINR,
  validateCustomAmount,
} from '../config/upi';
import {useRouter, useSeo} from '../lib/router';
import {CoffeeIllustration} from '../components/CoffeeIllustration';
import {CoffeeTierIcon} from '../components/CoffeeTierIcon';
import {QrPreviewModal} from '../components/QrPreviewModal';

const PAYMENT_STEPS = [
  'Open your preferred UPI application.',
  'Scan the QR code.',
  'Enter the selected amount if it is not already populated.',
  'Complete the payment in your UPI application.',
];

export function BuyMeACoffeePage() {
  useSeo({
    title: 'Buy Me a Coffee — Shan Portfolio',
    description:
      "Enjoyed Shan's portfolio? Drop by this quiet monochrome coffee corner to voluntarily support future creative projects via UPI.",
    robots: 'index, follow',
  });

  const {navigate} = useRouter();
  const selectionRef = useRef<HTMLElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedTierId, setSelectedTierId] = useState<string | null>('happy-coffee-break');
  const [selectionPulseKey, setSelectionPulseKey] = useState(0);
  const [customAmountRaw, setCustomAmountRaw] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customTouched, setCustomTouched] = useState(false);

  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const customValidation = useMemo(() => validateCustomAmount(customAmountRaw), [customAmountRaw]);

  const activeTier = useMemo(
    () => COFFEE_TIERS.find((tier) => tier.id === selectedTierId) ?? null,
    [selectedTierId],
  );

  const activeAmount: number | null = isCustomMode
    ? customValidation.isValid
      ? customValidation.value
      : null
    : activeTier?.amount ?? null;

  const formattedActiveAmount = activeAmount !== null ? formatINR(activeAmount) : null;

  const activeSelectionLabel = isCustomMode
    ? customValidation.isValid
      ? 'Custom amount'
      : 'Custom treat'
    : activeTier?.label ?? 'No amount selected';

  const isUpiConfigured = Boolean(UPI_CONFIG.upiId);
  const isQrConfigured = Boolean(UPI_CONFIG.qrImageUrl);
  const upiDeepLink = useMemo(() => buildUpiDeepLink(activeAmount), [activeAmount]);

  const handleScrollToSelection = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    selectionRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleSelectTier = (tierId: string) => {
    setIsCustomMode(false);
    setSelectedTierId(tierId);
    setCustomTouched(false);
    setSelectionPulseKey((prev) => prev + 1);
  };

  const handleActivateCustom = () => {
    setIsCustomMode(true);
    setSelectedTierId(null);
    window.requestAnimationFrame(() => {
      customInputRef.current?.focus();
    });
  };

  const handleCustomInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsCustomMode(true);
    setSelectedTierId(null);
    setCustomTouched(true);
    setCustomAmountRaw(event.target.value);
  };

  const handleCopyUpiId = async () => {
    if (!UPI_CONFIG.upiId) return;
    setCopyError(null);

    try {
      await navigator.clipboard.writeText(UPI_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2200);
    } catch {
      setCopyError('Could not copy automatically. Please copy the UPI ID manually.');
    }
  };

  const handleBackHome = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate('/');
  };

  return (
    <div className="bg-[#F6F6F4] text-[#0F0F0E]">
      {/* Subtle return link */}
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-8">
        <a
          href="/"
          onClick={handleBackHome}
          className="inline-flex min-h-[40px] items-center gap-2 rounded text-sm font-medium text-[#5F5F5B] transition-colors hover:text-[#0F0F0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to portfolio</span>
        </a>
      </div>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8 sm:pt-12 sm:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 animate-soft-rise">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#5F5F5B]">
              A LITTLE SOMETHING FOR THE CREATOR
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.5rem,4.8vw,4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#0F0F0E]">
              Hey, glad you stopped by.
            </h1>

            <p className="mt-4 font-display text-[clamp(1.2rem,2vw,1.5rem)] font-normal leading-[1.35] text-[#2B2B28]">
              I hope you enjoyed my little corner of the internet.
            </p>

            <p className="mt-6 max-w-[56ch] text-[15px] leading-[1.75] text-[#5F5F5B] sm:text-base">
              A lot of thought, creativity and countless little details go into building things like
              this. If you liked the design, enjoyed exploring my projects, or simply appreciate
              what I do, you can support my next creative adventure with a little coffee.
            </p>

            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <button
                type="button"
                onClick={handleScrollToSelection}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#0F0F0E] px-6 py-3 text-sm font-medium text-[#F6F6F4] whitespace-nowrap transition-all duration-150 ease-out hover:bg-[#2B2B28] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4]"
              >
                <span>Buy me a coffee</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="text-sm text-[#5F5F5B]">Just looking around? That&apos;s lovely too.</p>
            </div>
          </div>

          <div className="lg:col-span-5 animate-soft-rise" style={{animationDelay: '90ms'}}>
            <CoffeeIllustration />
          </div>
        </div>
      </section>

      {/* Hairline divider */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="h-px w-full bg-[rgba(15,15,14,0.1)]" />
      </div>

      {/* Interactive Coffee Selection — Minimal Editorial Rows */}
      <section
        ref={selectionRef}
        id="pick-your-treat"
        aria-labelledby="pick-treat-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2
              id="pick-treat-heading"
              className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-tight text-[#0F0F0E]"
            >
              Pick your little treat.
            </h2>
            <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.7] text-[#5F5F5B]">
              Choose a size or type your own amount in INR. Selecting an amount keeps it handy while
              you scan — it does not start a payment.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div
              role="radiogroup"
              aria-label="Coffee treat options"
              className="divide-y divide-[rgba(15,15,14,0.1)] border-y border-[rgba(15,15,14,0.1)]"
            >
              {COFFEE_TIERS.map((tier, index) => {
                const isSelected = !isCustomMode && selectedTierId === tier.id;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectTier(tier.id)}
                    className={`group relative flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-all duration-150 ease-out active:scale-[0.992] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F0F0E] sm:px-5 sm:py-6 ${
                      isSelected
                        ? 'bg-[#FFFFFF] shadow-[inset_0_0_0_1.5px_#0F0F0E]'
                        : 'bg-transparent hover:bg-[#FFFFFF]/70'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                      <span className="hidden w-6 shrink-0 text-xs text-[#5F5F5B] tabular-nums sm:inline">
                        0{index + 1}
                      </span>

                      <span
                        key={isSelected ? `${tier.id}-${selectionPulseKey}` : tier.id}
                        className={`inline-flex shrink-0 ${
                          isSelected ? 'animate-icon-hop' : 'transition-transform duration-150 group-hover:-translate-y-0.5'
                        }`}
                      >
                        <CoffeeTierIcon type={tier.icon} selected={isSelected} />
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-semibold text-[#0F0F0E] sm:text-base">
                            {tier.label}
                          </span>
                          {isSelected && (
                            <svg
                              key={`sparkle-${selectionPulseKey}`}
                              width="14"
                              height="14"
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true"
                              className="animate-sparkle-pop shrink-0 text-[#0F0F0E]"
                            >
                              <path
                                d="M8 1L9.5 6.5L15 8L9.5 9.5L8 15L6.5 9.5L1 8L6.5 6.5L8 1Z"
                                fill="currentColor"
                              />
                            </svg>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm text-[#5F5F5B]">{tier.description}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="font-display text-xl font-medium tracking-tight text-[#0F0F0E] tabular-nums sm:text-2xl">
                        {formatINR(tier.amount)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-150 ${
                          isSelected
                            ? 'border-[#0F0F0E] bg-[#0F0F0E] text-[#FFFFFF]'
                            : 'border-[rgba(15,15,14,0.25)] bg-transparent text-transparent group-hover:border-[#0F0F0E]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Custom amount editorial row */}
              <div
                onClick={handleActivateCustom}
                className={`flex flex-col justify-between gap-4 px-4 py-5 transition-all duration-150 sm:flex-row sm:items-center sm:px-5 sm:py-6 ${
                  isCustomMode
                    ? customTouched && !customValidation.isValid
                      ? 'bg-[#FFFFFF] shadow-[inset_0_0_0_1.5px_#7F1D1D]'
                      : 'bg-[#FFFFFF] shadow-[inset_0_0_0_1.5px_#0F0F0E]'
                    : 'bg-transparent hover:bg-[#FFFFFF]/70 cursor-text'
                }`}
              >
                <div className="flex items-start gap-4 sm:items-center sm:gap-5">
                  <span className="hidden w-6 shrink-0 text-xs text-[#5F5F5B] tabular-nums sm:inline">
                    05
                  </span>
                  <div>
                    <label
                      htmlFor="custom-treat-amount"
                      className="flex items-center gap-2 text-[15px] font-semibold text-[#0F0F0E] sm:text-base"
                    >
                      <span>Custom amount</span>
                      {isCustomMode && customValidation.isValid && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="animate-sparkle-pop shrink-0 text-[#0F0F0E]"
                        >
                          <path
                            d="M8 1L9.5 6.5L15 8L9.5 9.5L8 15L6.5 9.5L1 8L6.5 6.5L8 1Z"
                            fill="currentColor"
                          />
                        </svg>
                      )}
                    </label>
                    <p
                      id="custom-amount-feedback"
                      aria-live="polite"
                      className="mt-0.5 text-sm text-[#5F5F5B]"
                    >
                      {isCustomMode && customTouched && !customValidation.isValid ? (
                        <span className="font-medium text-[#7F1D1D]">{customValidation.error}</span>
                      ) : isCustomMode && customValidation.isValid && customValidation.value !== null ? (
                        <span className="text-[#0F0F0E] tabular-nums">
                          Ready to send {formatINR(customValidation.value)} via your UPI app.
                        </span>
                      ) : (
                        'Any positive amount in INR (₹1 – ₹1,00,000).'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:w-44 sm:shrink-0">
                  <div className="flex h-11 w-full items-center border-b border-[rgba(15,15,14,0.28)] bg-transparent px-1 focus-within:border-[#0F0F0E]">
                    <span className="text-base font-medium text-[#5F5F5B]" aria-hidden="true">
                      ₹
                    </span>
                    <input
                      ref={customInputRef}
                      id="custom-treat-amount"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="Other"
                      value={customAmountRaw}
                      onFocus={handleActivateCustom}
                      onChange={handleCustomInputChange}
                      onBlur={() => {
                        if (isCustomMode) setCustomTouched(true);
                      }}
                      aria-invalid={isCustomMode && customTouched && !customValidation.isValid}
                      aria-describedby="custom-amount-feedback"
                      className="w-full bg-transparent pl-2 font-display text-xl font-medium text-[#0F0F0E] tabular-nums placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-[#5F5F5B]/75 focus:outline-none"
                    />
                  </div>
                  {customAmountRaw && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomAmountRaw('');
                        setCustomTouched(false);
                        handleSelectTier('happy-coffee-break');
                      }}
                      className="min-h-[40px] shrink-0 rounded px-2 text-xs font-medium text-[#5F5F5B] transition-colors hover:text-[#0F0F0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UPI Payment Section */}
      <section
        id="upi-details"
        aria-labelledby="upi-heading"
        className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-24"
      >
        <div className="rounded-2xl border border-[rgba(15,15,14,0.1)] bg-[#FFFFFF] p-6 sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left column: Monochrome QR placeholder / configured QR */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="w-full max-w-[320px] border border-dashed border-[rgba(15,15,14,0.24)] bg-[#F6F6F4] p-6 text-center rounded-xl">
                {isQrConfigured && UPI_CONFIG.qrImageUrl ? (
                  <button
                    type="button"
                    onClick={() => setQrModalOpen(true)}
                    aria-label={`Enlarge UPI QR code for ${UPI_CONFIG.displayName}`}
                    className="group flex w-full flex-col items-center rounded-lg bg-[#FFFFFF] p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
                  >
                    <img
                      src={UPI_CONFIG.qrImageUrl}
                      alt={`UPI QR code for ${UPI_CONFIG.displayName}`}
                      referrerPolicy="no-referrer"
                      className="aspect-square w-full max-w-[240px] object-contain"
                    />
                    <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0F0F0E] group-hover:underline">
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tap to enlarge</span>
                    </span>
                  </button>
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center rounded-lg bg-[#FFFFFF] px-6 py-8">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#ECECE9] text-[#0F0F0E]">
                      <QrCode className="h-7 w-7 stroke-[1.5]" aria-hidden="true" />
                    </div>
                    <p className="mt-5 font-display text-lg font-medium text-[#0F0F0E]">
                      Your UPI QR will appear here
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#5F5F5B]">
                      Reserved static frame for Shan&apos;s real UPI QR image. No fake payment code
                      is generated.
                    </p>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-[rgba(15,15,14,0.1)] pt-4 text-left">
                  <span className="text-xs text-[#5F5F5B]">{activeSelectionLabel}</span>
                  <span className="font-display text-xl font-medium text-[#0F0F0E] tabular-nums">
                    {formattedActiveAmount ?? '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right column: Copy, instructions, supported apps */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <h2
                id="upi-heading"
                className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-tight text-[#0F0F0E]"
              >
                Ready to make my day?
              </h2>
              <p className="mt-2.5 text-base text-[#5F5F5B]">
                Scan, sip and send a little happiness.
              </p>

              {/* Hairline details rows */}
              <div className="mt-8 divide-y divide-[rgba(15,15,14,0.1)] border-y border-[rgba(15,15,14,0.1)]">
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <span className="text-sm text-[#5F5F5B]">Selected amount</span>
                  <span className="font-display text-xl font-medium text-[#0F0F0E] tabular-nums">
                    {formattedActiveAmount ? (
                      <>
                        {formattedActiveAmount}
                        <span className="ml-2 font-sans text-xs font-normal text-[#5F5F5B]">
                          · {activeSelectionLabel}
                        </span>
                      </>
                    ) : (
                      <span className="font-sans text-sm font-medium text-[#5F5F5B]">
                        Pick a valid amount above
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-xs text-[#5F5F5B]">UPI ID</div>
                    {isUpiConfigured && UPI_CONFIG.upiId ? (
                      <div className="mt-0.5 font-mono text-sm font-medium text-[#0F0F0E] break-all">
                        {UPI_CONFIG.upiId}
                      </div>
                    ) : (
                      <div className="mt-0.5 text-sm font-medium text-[#5F5F5B]">
                        Not configured yet
                      </div>
                    )}
                  </div>

                  {isUpiConfigured && UPI_CONFIG.upiId ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyUpiId}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#ECECE9] px-4 text-xs font-medium text-[#0F0F0E] whitespace-nowrap transition-colors hover:bg-[#DFDFDA] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy UPI ID</span>
                          </>
                        )}
                      </button>

                      {upiDeepLink && (
                        <a
                          href={upiDeepLink}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F0F0E] px-4 text-xs font-medium text-[#F6F6F4] whitespace-nowrap transition-colors hover:bg-[#2B2B28] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
                        >
                          <span>Open UPI app</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-[#5F5F5B]">
                      Copy &amp; direct link activate once your UPI ID is set.
                    </span>
                  )}
                </div>
              </div>

              {copyError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#7F1D1D]">
                  {copyError}
                </p>
              )}

              {/* How to pay */}
              <div className="mt-7">
                <h3 className="font-sans text-sm font-semibold text-[#0F0F0E]">How to pay</h3>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#5F5F5B]">
                  {PAYMENT_STEPS.map((step, index) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECECE9] text-[11px] font-semibold text-[#0F0F0E] tabular-nums">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Popular UPI apps strip */}
              <div className="mt-8">
                <p className="text-xs text-[#5F5F5B]">
                  Works with popular UPI applications when scanning the QR code:
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {SUPPORTED_UPI_APPS.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center gap-2 rounded-lg bg-[#F6F6F4] px-3 py-2.5 text-xs font-medium text-[#0F0F0E]"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold"
                        style={{backgroundColor: app.monogramBg, color: app.monogramInk}}
                      >
                        {app.shortLabel}
                      </span>
                      <span className="truncate">{app.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-[#5F5F5B]">
                Payment is completed outside this website in your chosen UPI app. This page does not
                process payments, connect to payment apps, or verify completed transfers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Thank-You Section */}
      <section
        aria-labelledby="thank-you-heading"
        className="mx-auto max-w-3xl px-5 pt-4 pb-24 text-center sm:px-8 sm:pb-28"
      >
        {/* Tasteful mini monochrome coffee illustration */}
        <div className="mx-auto mb-6 flex justify-center">
          <svg
            width="54"
            height="48"
            viewBox="0 0 54 48"
            fill="none"
            aria-hidden="true"
            className="text-[#0F0F0E]"
          >
            <path
              d="M20 13C19.2 10.7 21.2 9.4 20.2 7"
              stroke="#5F5F5B"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="animate-steam-1"
            />
            <path
              d="M27 12C26.2 9.5 28.4 8 27.2 5.4"
              stroke="#0F0F0E"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="animate-steam-2"
            />
            <path
              d="M34 13.4C33.3 11.2 35 10 34 7.8"
              stroke="#5F5F5B"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="animate-steam-3"
            />
            <path
              d="M14 18H39V28C39 34.0751 34.0751 39 28 39H25C18.9249 39 14 34.0751 14 28V18Z"
              fill="#FFFFFF"
              stroke="#0F0F0E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M39 21.5H42C44.7614 21.5 47 23.7386 47 26.5C47 29.2614 44.7614 31.5 42 31.5H38.5"
              stroke="#0F0F0E"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="22.8" cy="27.2" r="1.15" fill="#0F0F0E" />
            <circle cx="30.2" cy="27.2" r="1.15" fill="#0F0F0E" />
            <path
              d="M24.2 30.8C25.5 32.1 27.5 32.1 28.8 30.8"
              stroke="#0F0F0E"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            <path d="M9 42H44" stroke="#0F0F0E" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>

        <h2
          id="thank-you-heading"
          className="font-display text-[clamp(1.85rem,3.2vw,2.6rem)] font-medium leading-[1.15] tracking-tight text-[#0F0F0E]"
        >
          You&apos;re the sweetest. Seriously.
        </h2>

        <p className="mx-auto mt-5 max-w-[58ch] text-base leading-[1.75] text-[#5F5F5B]">
          Whether you bought me a coffee, explored my projects, or just spent a few minutes here,
          thank you. Every little bit of encouragement keeps me curious, creative and excited to
          build what&apos;s next.
        </p>

        <p className="mt-8 font-display text-lg italic text-[#0F0F0E]">
          Made with curiosity, creativity &amp; a little caffeine. ☕
        </p>

        <div className="mt-9">
          <a
            href="/"
            onClick={handleBackHome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(15,15,14,0.2)] px-5 py-2.5 text-sm font-medium text-[#0F0F0E] whitespace-nowrap transition-colors hover:border-[#0F0F0E] hover:bg-[#FFFFFF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to portfolio</span>
          </a>
        </div>
      </section>

      {isQrConfigured && UPI_CONFIG.qrImageUrl && (
        <QrPreviewModal
          isOpen={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
          qrImageUrl={UPI_CONFIG.qrImageUrl}
          displayName={UPI_CONFIG.displayName}
          amountLabel={formattedActiveAmount}
        />
      )}
    </div>
  );
}
