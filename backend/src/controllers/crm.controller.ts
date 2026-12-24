import type { Request, Response } from "express";
import {
  createExperience,
  createProject,
  createService,
  createTestimonial,
  deleteExperience,
  deleteProject,
  deleteService,
  deleteTestimonial,
  getCrmBootstrapData,
  getNavigationConfig,
  listExperiences,
  listProjects,
  listPublicProjects,
  listPublicServices,
  listPublicTestimonials,
  listServices,
  listTestimonials,
  updateExperience,
  updateProject,
  updateService,
  updateTestimonial,
  upsertNavigationConfig,
} from "../services/crm.service.js";
import { AppError } from "../utils/appError.js";
import {
  experienceSchema,
  navigationSchema,
  projectSchema,
  serviceSchema,
  testimonialSchema,
} from "../validators/crm.validator.js";

function paramId(req: Request): string {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!id) throw new AppError("Record ID is required.", 400);
  return id;
}

// Bootstrap
export async function getBootstrap(_req: Request, res: Response): Promise<void> {
  const data = await getCrmBootstrapData();
  res.status(200).json({ success: true, data });
}

// Projects
export async function getPublicProjects(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listPublicProjects() });
}
export async function getProjects(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listProjects() });
}
export async function postProject(req: Request, res: Response): Promise<void> {
  const data = await createProject(projectSchema.parse(req.body));
  res.status(201).json({ success: true, data });
}
export async function patchProject(req: Request, res: Response): Promise<void> {
  const data = await updateProject(paramId(req), projectSchema.partial().parse(req.body));
  res.status(200).json({ success: true, data });
}
export async function removeProject(req: Request, res: Response): Promise<void> {
  await deleteProject(paramId(req));
  res.status(200).json({ success: true, message: "Project deleted." });
}

// Experience
export async function getPublicExperiences(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listExperiences() });
}
export async function getExperiences(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listExperiences() });
}
export async function postExperience(req: Request, res: Response): Promise<void> {
  const data = await createExperience(experienceSchema.parse(req.body));
  res.status(201).json({ success: true, data });
}
export async function patchExperience(req: Request, res: Response): Promise<void> {
  const data = await updateExperience(paramId(req), experienceSchema.partial().parse(req.body));
  res.status(200).json({ success: true, data });
}
export async function removeExperience(req: Request, res: Response): Promise<void> {
  await deleteExperience(paramId(req));
  res.status(200).json({ success: true, message: "Experience deleted." });
}

// Services
export async function getPublicServices(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listPublicServices() });
}
export async function getServices(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listServices() });
}
export async function postService(req: Request, res: Response): Promise<void> {
  const data = await createService(serviceSchema.parse(req.body));
  res.status(201).json({ success: true, data });
}
export async function patchService(req: Request, res: Response): Promise<void> {
  const data = await updateService(paramId(req), serviceSchema.partial().parse(req.body));
  res.status(200).json({ success: true, data });
}
export async function removeService(req: Request, res: Response): Promise<void> {
  await deleteService(paramId(req));
  res.status(200).json({ success: true, message: "Service deleted." });
}

// Testimonials
export async function getPublicTestimonials(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listPublicTestimonials() });
}
export async function getTestimonials(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, items: await listTestimonials() });
}
export async function postTestimonial(req: Request, res: Response): Promise<void> {
  const data = await createTestimonial(testimonialSchema.parse(req.body));
  res.status(201).json({ success: true, data });
}
export async function patchTestimonial(req: Request, res: Response): Promise<void> {
  const data = await updateTestimonial(paramId(req), testimonialSchema.partial().parse(req.body));
  res.status(200).json({ success: true, data });
}
export async function removeTestimonial(req: Request, res: Response): Promise<void> {
  await deleteTestimonial(paramId(req));
  res.status(200).json({ success: true, message: "Testimonial deleted." });
}

// Navigation
export async function getNavigation(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, data: await getNavigationConfig() });
}
export async function putNavigation(req: Request, res: Response): Promise<void> {
  const data = await upsertNavigationConfig(navigationSchema.parse(req.body));
  res.status(200).json({ success: true, data });
}
