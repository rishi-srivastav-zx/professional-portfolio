export { axiosClient, default } from "./client/axiosClient";
export {
  registerUnauthorizedHandler,
  resetUnauthorizedGuard,
  setupInterceptors,
} from "./client/interceptors";
export { API_CONFIG } from "./config/api.config";
export { API_ENDPOINTS } from "./constants/apiEndpoints";
export { AuthProvider, useAuth } from "./contexts";
export type { AuthContextValue, AuthProviderProps } from "./contexts";
export * from "./services";
export * from "./types/api.types";
export { getApiBaseUrl } from "./utils/baseUrl";
export {
  ApiClientError,
  getErrorMessage,
  isApiClientError,
  parseApiError,
} from "./utils/errorHandler";
export {
  getCookieValue,
  isMutatingMethod,
  normalizeEmail,
} from "./utils/requestHelpers";
