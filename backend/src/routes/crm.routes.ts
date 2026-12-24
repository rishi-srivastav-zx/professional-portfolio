import { Router } from "express";
import {
  getBootstrap,
  getExperiences,
  getNavigation,
  getPublicExperiences,
  getPublicServices,
  getPublicTestimonials,
  getProjects,
  getPublicProjects,
  getServices,
  getTestimonials,
  patchExperience,
  patchProject,
  patchService,
  patchTestimonial,
  postExperience,
  postProject,
  postService,
  postTestimonial,
  putNavigation,
  removeExperience,
  removeProject,
  removeService,
  removeTestimonial,
} from "../controllers/crm.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { verifyCsrfToken } from "../middlewares/csrf.middleware.js";
import {
  contentWriteRateLimiter,
  deleteRateLimiter,
} from "../middlewares/rateLimiter.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

/**
 * Strictly scoped CRM routes ONLY for verified sidebar sections:
 * - Projects (/api/crm/projects)
 * - Experience (/api/crm/experiences)
 * - Services (/api/crm/services)
 * - Testimonials (/api/crm/testimonials)
 * - Navigation & Footer (/api/crm/navigation)
 *
 * Explicitly EXCLUDED: Settings, SEO Manager, Skills Manager.
 */
export const crmRouter = Router();

// Public read-only endpoints for portfolio sections
crmRouter.get("/public/projects", getPublicProjects);
crmRouter.get("/public/experiences", getPublicExperiences);
crmRouter.get("/public/services", getPublicServices);
crmRouter.get("/public/testimonials", getPublicTestimonials);

crmRouter.use(authenticate, requireAdmin);

crmRouter.get("/bootstrap", getBootstrap);

// Projects
crmRouter.get("/projects", getProjects);
crmRouter.post("/projects", verifyCsrfToken, contentWriteRateLimiter, postProject);
crmRouter.patch("/projects/:id", verifyCsrfToken, contentWriteRateLimiter, patchProject);
crmRouter.delete("/projects/:id", verifyCsrfToken, deleteRateLimiter, removeProject);

// Experience
crmRouter.get("/experiences", getExperiences);
crmRouter.post("/experiences", verifyCsrfToken, contentWriteRateLimiter, postExperience);
crmRouter.patch("/experiences/:id", verifyCsrfToken, contentWriteRateLimiter, patchExperience);
crmRouter.delete("/experiences/:id", verifyCsrfToken, deleteRateLimiter, removeExperience);

// Services
crmRouter.get("/services", getServices);
crmRouter.post("/services", verifyCsrfToken, contentWriteRateLimiter, postService);
crmRouter.patch("/services/:id", verifyCsrfToken, contentWriteRateLimiter, patchService);
crmRouter.delete("/services/:id", verifyCsrfToken, deleteRateLimiter, removeService);

// Testimonials
crmRouter.get("/testimonials", getTestimonials);
crmRouter.post("/testimonials", verifyCsrfToken, contentWriteRateLimiter, postTestimonial);
crmRouter.patch("/testimonials/:id", verifyCsrfToken, contentWriteRateLimiter, patchTestimonial);
crmRouter.delete("/testimonials/:id", verifyCsrfToken, deleteRateLimiter, removeTestimonial);

// Navigation & Footer
crmRouter.get("/navigation", getNavigation);
crmRouter.put("/navigation", verifyCsrfToken, contentWriteRateLimiter, putNavigation);
