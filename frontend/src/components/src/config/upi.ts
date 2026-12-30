/**
 * Centralized UPI & Buy Me a Coffee configuration.
 *
 * To activate real UPI details later:
 * 1. Set `displayName` to your payee display name (e.g. "Shan").
 * 2. Set `upiId` to your real UPI handle (e.g. "yourname@okbank").
 * 3. Place your QR image in `/public/images/upi-qr.png` (or import it) and set `qrImageUrl`.
 *
 * While `upiId` and `qrImageUrl` remain `null`, the UI displays clean static
 * placeholders and never invents a fake QR code, fake UPI handle, or fake payment state.
 */

export interface UpiConfig {
  /** Payee display name shown once configured (or as friendly header label). */
  displayName: string;
  /** Real UPI ID (e.g., "name@okaxis"). Keep `null` until supplied. */
  upiId: string | null;
  /** Path or URL to your real static UPI QR image. Keep `null` until supplied. */
  qrImageUrl: string | null;
  /** Optional note prefix included when generating a UPI deep link after `upiId` is set. */
  notePrefix: string;
}

export const UPI_CONFIG: UpiConfig = {
  displayName: 'Shan',
  upiId: null,
  qrImageUrl: null,
  notePrefix: 'Coffee for Shan Portfolio',
};

export interface CoffeeTier {
  id: string;
  amount: number;
  label: string;
  description: string;
  icon: 'little' | 'break' | 'espresso' | 'cookies';
}

export const COFFEE_TIERS: CoffeeTier[] = [
  {
    id: 'tiny-coffee',
    amount: 29,
    label: 'A tiny coffee',
    description: 'A quick warm sip for the morning desk.',
    icon: 'little',
  },
  {
    id: 'happy-coffee-break',
    amount: 59,
    label: 'A happy coffee break',
    description: 'Fuels a calm afternoon of thoughtful polish.',
    icon: 'break',
  },
  {
    id: 'double-espresso',
    amount: 99,
    label: 'A double espresso',
    description: 'Sharp focus for late-night creative builds.',
    icon: 'espresso',
  },
  {
    id: 'coffee-cookies',
    amount: 149,
    label: 'Coffee and cookies',
    description: 'The full cozy setup for the next big idea.',
    icon: 'cookies',
  },
];

export interface UpiAppOption {
  id: string;
  name: string;
  shortLabel: string;
  hint: string;
  monogramBg: string;
  monogramInk: string;
}

export const SUPPORTED_UPI_APPS: UpiAppOption[] = [
  {
    id: 'gpay',
    name: 'Google Pay',
    shortLabel: 'G',
    hint: 'Scan QR in GPay',
    monogramBg: '#ECECE9',
    monogramInk: '#0F0F0E',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    shortLabel: 'P',
    hint: 'Scan QR in PhonePe',
    monogramBg: '#ECECE9',
    monogramInk: '#0F0F0E',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    shortLabel: 'Pt',
    hint: 'Scan QR in Paytm',
    monogramBg: '#ECECE9',
    monogramInk: '#0F0F0E',
  },
  {
    id: 'bhim',
    name: 'BHIM',
    shortLabel: 'B',
    hint: 'Scan QR in BHIM',
    monogramBg: '#ECECE9',
    monogramInk: '#0F0F0E',
  },
];

export const MIN_CUSTOM_AMOUNT = 1;
export const MAX_CUSTOM_AMOUNT = 100000;

export interface AmountValidationResult {
  isValid: boolean;
  value: number | null;
  error: string | null;
}

/**
 * Safely validates user-entered custom INR amounts.
 * Accepts positive finite numbers up to MAX_CUSTOM_AMOUNT with at most 2 decimals.
 * Rejects empty strings, scientific notation, signs, symbols, zero, negative, or unsafe values.
 */
export function validateCustomAmount(raw: string): AmountValidationResult {
  const trimmed = raw.trim();

  if (!trimmed) {
    return {
      isValid: false,
      value: null,
      error: 'Please enter an amount in ₹ to continue.',
    };
  }

  // Strictly match plain digits with optional up to 2 decimal places
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return {
      isValid: false,
      value: null,
      error: 'Enter a valid positive number (up to 2 decimal places).',
    };
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return {
      isValid: false,
      value: null,
      error: 'That amount could not be read. Please try another number.',
    };
  }

  if (parsed < MIN_CUSTOM_AMOUNT) {
    return {
      isValid: false,
      value: null,
      error: `Minimum custom amount is ${formatINR(MIN_CUSTOM_AMOUNT)}.`,
    };
  }

  if (parsed > MAX_CUSTOM_AMOUNT) {
    return {
      isValid: false,
      value: null,
      error: `Please enter an amount up to ${formatINR(MAX_CUSTOM_AMOUNT)}.`,
    };
  }

  return {
    isValid: true,
    value: Math.round(parsed * 100) / 100,
    error: null,
  };
}

/**
 * Formats an INR amount consistently using Indian numbering conventions.
 */
export function formatINR(amount: number): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

/**
 * Builds a UPI payment deep link ONLY when a real UPI ID is configured.
 * Returns `null` when unconfigured so no fake link is ever exposed.
 */
export function buildUpiDeepLink(amount: number | null): string | null {
  if (!UPI_CONFIG.upiId) {
    return null;
  }

  const params = new URLSearchParams({
    pa: UPI_CONFIG.upiId,
    pn: UPI_CONFIG.displayName,
    cu: 'INR',
  });

  if (amount !== null && Number.isFinite(amount) && amount >= MIN_CUSTOM_AMOUNT) {
    params.set('am', amount.toFixed(amount % 1 === 0 ? 0 : 2));
  }

  if (UPI_CONFIG.notePrefix) {
    params.set('tn', UPI_CONFIG.notePrefix);
  }

  return `upi://pay?${params.toString()}`;
}
