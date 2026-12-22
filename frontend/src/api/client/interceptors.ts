import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { API_CONFIG } from "../config/api.config";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { parseApiError } from "../utils/errorHandler";
import { getCookieValue, isMutatingMethod } from "../utils/requestHelpers";

export type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let isHandlingUnauthorized = false;

export function registerUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
  if (!handler) {
    isHandlingUnauthorized = false;
  }
}

export function resetUnauthorizedGuard(): void {
  isHandlingUnauthorized = false;
}

function isAuthEntryRequest(url?: string): boolean {
  if (!url) {
    return false;
  }
  return (
    url.includes(API_ENDPOINTS.AUTH.LOGIN) ||
    url.includes(API_ENDPOINTS.AUTH.ME)
  );
}

function handleRequest(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  config.withCredentials = API_CONFIG.withCredentials;

  // Attach readable double-submit CSRF cookie header on state-changing requests.
  // Never read or store HttpOnly authentication cookies in JS/localStorage.
  if (isMutatingMethod(config.method)) {
    const csrfToken = getCookieValue(API_CONFIG.csrfCookieName);
    if (csrfToken) {
      config.headers.set(API_CONFIG.csrfHeaderName, csrfToken);
    }
  }

  return config;
}

function handleRequestError(error: unknown): Promise<never> {
  return Promise.reject(parseApiError(error));
}

function handleResponseError(error: AxiosError): Promise<never> {
  const normalizedError = parseApiError(error);
  const requestUrl = error.config?.url;

  // Deduplicate unauthorized notifications and never trigger on login/me checks
  // to avoid redirect loops or duplicate logout requests.
  if (
    normalizedError.status === 401 &&
    !isAuthEntryRequest(requestUrl) &&
    unauthorizedHandler &&
    !isHandlingUnauthorized
  ) {
    isHandlingUnauthorized = true;
    try {
      unauthorizedHandler();
    } finally {
      queueMicrotask(() => {
        isHandlingUnauthorized = false;
      });
    }
  }

  return Promise.reject(normalizedError);
}

export function setupInterceptors(client: AxiosInstance): AxiosInstance {
  client.interceptors.request.use(handleRequest, handleRequestError);
  client.interceptors.response.use(
    (response) => response,
    handleResponseError,
  );
  return client;
}
