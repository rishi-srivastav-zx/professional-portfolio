export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    ME: "/api/auth/me",
  },
  HEALTH: {
    SERVER: "/api/health",
    DATABASE: "/api/health/db",
  },
} as const;
