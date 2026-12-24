import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  slug: z.string().trim().min(1, "Slug is required").max(180),
  description: z.string().trim().max(1000).default(""),
  longDescription: z.string().trim().max(5000).default(""),
  category: z.string().trim().min(1).max(80).default("Web Application"),
  technologies: z.array(z.string().trim().min(1).max(50)).default([]),
  thumbnail: z.string().trim().max(500).default(""),
  gallery: z.array(z.string().trim().max(500)).default([]),
  liveUrl: z.string().trim().max(500).default(""),
  githubUrl: z.string().trim().max(500).default(""),
  featured: z.boolean().default(false),
  status: z.enum(["published", "draft"]).default("published"),
  order: z.number().int().min(0).optional(),
});

export const experienceSchema = z.object({
  number: z.string().trim().max(10).default("01"),
  organization: z.string().trim().min(1, "Organization is required").max(140),
  title: z.string().trim().min(1, "Title is required").max(140),
  year: z.string().trim().min(1, "Year is required").max(60),
  backgroundImage: z.string().trim().max(500).default(""),
  isCurrent: z.boolean().default(false),
  order: z.number().int().min(0).optional(),
});

export const serviceSchema = z.object({
  number: z.string().trim().max(10).default("01"),
  title: z.string().trim().min(1, "Title is required").max(140),
  description: z.string().trim().max(2000).default(""),
  icon: z.string().trim().max(120).default(""),
  thumbnail: z.string().trim().max(500).default(""),
  thumbAlt: z.string().trim().max(300).default(""),
  alignRight: z.boolean().default(false),
  features: z.array(z.string().trim().min(1).max(160)).default([]),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).optional(),
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(1, "Client name is required").max(120),
  company: z.string().trim().max(120).default(""),
  role: z.string().trim().max(120).default(""),
  avatar: z.string().trim().max(500).default(""),
  videoUrl: z.string().trim().max(500).default(""),
  quote: z.string().trim().min(1, "Quote is required").max(2000),
  rating: z.number().int().min(1).max(5).default(5),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).optional(),
});

const navLinkSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().min(1).max(500),
  visible: z.boolean(),
  order: z.number().int().min(0),
});

const socialLinkSchema = z.object({
  id: z.string().trim().min(1),
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().min(1).max(500),
  visible: z.boolean(),
});

export const navigationSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  headerLinks: z.array(navLinkSchema),
  footerDescription: z.string().trim().max(1000).default(""),
  footerLinks: z.array(navLinkSchema),
  socialLinks: z.array(socialLinkSchema),
  copyrightText: z.string().trim().max(240).default(""),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export type NavigationInput = z.infer<typeof navigationSchema>;
