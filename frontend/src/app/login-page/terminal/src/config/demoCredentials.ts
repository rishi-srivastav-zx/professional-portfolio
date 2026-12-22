/**
 * Frontend-only demonstration configuration.
 *
 * This project performs NO real authentication, sends NO network requests,
 * and stores NO passwords in localStorage or cookies.
 */

export const DEMO_ALLOWED_EMAILS: readonly string[] = [
  'developer@example.com',
  'admin@workspace.dev',
  'alex@terminal.io',
];

export const DEMO_PRIMARY_EMAIL = DEMO_ALLOWED_EMAILS[0];

// Configurable frontend-only demo passphrase (never persisted to storage)
export const DEMO_PASSWORD = 'terminal2026';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailFormat(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isAllowedDemoEmail(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return DEMO_ALLOWED_EMAILS.some((email) => email.toLowerCase() === normalized);
}

export function verifyDemoPassword(value: string): boolean {
  return value === DEMO_PASSWORD;
}
