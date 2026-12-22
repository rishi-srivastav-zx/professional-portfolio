const MUTATING_HTTP_METHODS = new Set(["post", "put", "patch", "delete"]);

export function isMutatingMethod(method?: string): boolean {
  if (!method) {
    return false;
  }
  return MUTATING_HTTP_METHODS.has(method.toLowerCase());
}

/**
 * Reads a non-HttpOnly browser cookie by name (used for the readable double-submit
 * CSRF token cookie). HttpOnly auth cookies are intentionally inaccessible to JS
 * and are sent automatically by the browser with `withCredentials: true`.
 */
export function getCookieValue(name: string): string | null {
  if (typeof document === "undefined" || !document.cookie) {
    return null;
  }

  const encodedName = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";");

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.startsWith(encodedName)) {
      return decodeURIComponent(part.slice(encodedName.length));
    }
  }

  return null;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
