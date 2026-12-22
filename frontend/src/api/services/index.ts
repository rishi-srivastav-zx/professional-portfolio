export * as authService from "./auth/auth.service";
export * as healthService from "./health/health.service";
export {
  getCurrentUser,
  login,
  logout,
} from "./auth/auth.service";
export {
  getDatabaseHealth,
  getServerHealth,
} from "./health/health.service";
