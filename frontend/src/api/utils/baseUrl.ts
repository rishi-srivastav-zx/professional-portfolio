const DEFAULT_DEV_API_URL = "http://localhost:5000";

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

/**
 * Resolves the backend API base URL from public environment variables.
 * Never place secrets in NEXT_PUBLIC_* variables.
 */
export function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL;

  if (configuredUrl && configuredUrl.trim().length > 0) {
    return normalizeBaseUrl(configuredUrl);
  }

  if (process.env.NODE_ENV !== "production") {
    return DEFAULT_DEV_API_URL;
  }

  return "";
}
