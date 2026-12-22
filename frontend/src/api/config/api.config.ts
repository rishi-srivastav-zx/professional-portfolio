import { getApiBaseUrl } from "../utils/baseUrl";

export const API_CONFIG = {
  baseURL: getApiBaseUrl(),
  timeout: 15_000,
  withCredentials: true,
  csrfCookieName: "csrf_token",
  csrfHeaderName: "X-CSRF-Token",
  defaultHeaders: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
} as const;
