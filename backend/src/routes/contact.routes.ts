import { Router } from "express";
import {
  getContacts,
  removeContact,
  submitContact,
  submitPaymentLead,
  toggleContactRead,
} from "../controllers/contact.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { verifyCsrfToken, verifyOrigin } from "../middlewares/csrf.middleware.js";
import {
  contentWriteRateLimiter,
  deleteRateLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

export const contactRouter = Router();

// Public contact submission (rate-limited + origin-verified)
contactRouter.post("/", verifyOrigin, contentWriteRateLimiter, submitContact);
contactRouter.post("/payment-lead", verifyOrigin, contentWriteRateLimiter, submitPaymentLead);

// Admin message management
contactRouter.use(authenticate, requireAdmin);
contactRouter.get("/", getContacts);
contactRouter.patch("/:id/read", verifyCsrfToken, toggleContactRead);
contactRouter.delete("/:id", verifyCsrfToken, deleteRateLimiter, removeContact);
