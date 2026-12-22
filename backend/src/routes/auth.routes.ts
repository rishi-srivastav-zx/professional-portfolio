import { Router } from "express";
import { getMe, login, logout } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  verifyCsrfToken,
  verifyOrigin,
} from "../middlewares/csrf.middleware.js";
import {
  createLoginRateLimiter,
  loginRateLimiter,
  type LoginRateLimiterOptions,
} from "../middlewares/rateLimiter.middleware.js";

export function createAuthRouter(options?: {
  rateLimiterOptions?: LoginRateLimiterOptions;
}): Router {
  const router = Router();
  const limiter = options?.rateLimiterOptions
    ? createLoginRateLimiter(options.rateLimiterOptions)
    : loginRateLimiter;

  router.post("/login", verifyOrigin, limiter, login);
  router.post("/logout", verifyCsrfToken, logout);
  router.get("/me", authenticate, getMe);

  return router;
}

export const authRouter = createAuthRouter();
