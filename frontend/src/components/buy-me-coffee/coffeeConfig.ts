import { PROFILE } from "@/lib/profile";

export interface CoffeeOption {
  id: string;
  amount: number;
  label: string;
  detail: string;
}

export const COFFEE_OPTIONS: readonly CoffeeOption[] = [
  {
    id: "tiny",
    amount: 29,
    label: "A tiny coffee",
    detail: "A sweet little cheer for a helpful detail or note.",
  },
  {
    id: "break",
    amount: 59,
    label: "A happy coffee break",
    detail: "Fuels an afternoon of careful polish and clean code.",
  },
  {
    id: "espresso",
    amount: 99,
    label: "A double espresso",
    detail: "Extra energy for late-night builds and new ideas.",
  },
  {
    id: "cookies",
    amount: 149,
    label: "Coffee and cookies",
    detail: "Warm encouragement for everything I create next.",
  },
] as const;

/**
 * Centralized UPI configuration.
 * Defaults to the portfolio owner's UPI QR and ID, and can be overridden via
 * NEXT_PUBLIC_UPI_ID, NEXT_PUBLIC_UPI_PAYEE_NAME, and NEXT_PUBLIC_UPI_QR_IMAGE.
 */
export const UPI_CONFIG = {
  upiId: process.env.NEXT_PUBLIC_UPI_ID?.trim() || "rishisrivastav4343@oksbi",
  payeeName:
    process.env.NEXT_PUBLIC_UPI_PAYEE_NAME?.trim() || PROFILE.fullName,
  qrImageUrl:
    process.env.NEXT_PUBLIC_UPI_QR_IMAGE?.trim() || "/assets/images/upi-qr.jpg",
  currency: "INR",
} as const;

export function buildUpiDeepLink(amount: number): string | null {
  if (!UPI_CONFIG.upiId || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const params = new URLSearchParams({
    pa: UPI_CONFIG.upiId,
    pn: UPI_CONFIG.payeeName,
    am: String(Math.round(amount)),
    cu: UPI_CONFIG.currency,
    tn: "Buy me a coffee",
  });
  return `upi://pay?${params.toString()}`;
}
