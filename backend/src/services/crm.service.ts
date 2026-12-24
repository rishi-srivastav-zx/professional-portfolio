import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";
import { AppError } from "../utils/appError.js";
import type {
  ExperienceInput,
  NavigationInput,
  ProjectInput,
  ServiceInput,
  TestimonialInput,
} from "../validators/crm.validator.js";

function handleDbError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError("A record with this unique value already exists.", 409);
    }
    if (error.code === "P2025") {
      throw new AppError("Record not found.", 404);
    }
  }
  throw error;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
export async function listProjects() {
  return prisma.project.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
}

export async function listPublicProjects() {
  return prisma.project.findMany({
    where: { status: "published" },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function createProject(input: ProjectInput) {
  try {
    const count = await prisma.project.count();
    return await prisma.project.create({
      data: { ...input, order: input.order ?? count + 1 },
    });
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateProject(id: string, input: Partial<ProjectInput>) {
  try {
    return await prisma.project.update({ where: { id }, data: input });
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteProject(id: string) {
  try {
    await prisma.project.delete({ where: { id } });
  } catch (err) {
    handleDbError(err);
  }
}

// ---------------------------------------------------------------------------
// Experience
// ---------------------------------------------------------------------------
export async function listExperiences() {
  return prisma.experience.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
}

export async function createExperience(input: ExperienceInput) {
  try {
    const count = await prisma.experience.count();
    const order = input.order ?? count + 1;
    return await prisma.experience.create({
      data: {
        ...input,
        number: input.number || String(order).padStart(2, "0"),
        order,
      },
    });
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateExperience(id: string, input: Partial<ExperienceInput>) {
  try {
    return await prisma.experience.update({ where: { id }, data: input });
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteExperience(id: string) {
  try {
    await prisma.experience.delete({ where: { id } });
  } catch (err) {
    handleDbError(err);
  }
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
export async function listServices() {
  return prisma.service.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
}

export async function listPublicServices() {
  return prisma.service.findMany({
    where: { visible: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function createService(input: ServiceInput) {
  try {
    const count = await prisma.service.count();
    const order = input.order ?? count + 1;
    return await prisma.service.create({
      data: {
        ...input,
        number: input.number || String(order).padStart(2, "0"),
        order,
      },
    });
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateService(id: string, input: Partial<ServiceInput>) {
  try {
    return await prisma.service.update({ where: { id }, data: input });
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteService(id: string) {
  try {
    await prisma.service.delete({ where: { id } });
  } catch (err) {
    handleDbError(err);
  }
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
export async function listTestimonials() {
  return prisma.testimonial.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
}

export async function listPublicTestimonials() {
  return prisma.testimonial.findMany({
    where: { visible: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function createTestimonial(input: TestimonialInput) {
  try {
    const count = await prisma.testimonial.count();
    return await prisma.testimonial.create({
      data: { ...input, order: input.order ?? count + 1 },
    });
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateTestimonial(id: string, input: Partial<TestimonialInput>) {
  try {
    return await prisma.testimonial.update({ where: { id }, data: input });
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteTestimonial(id: string) {
  try {
    await prisma.testimonial.delete({ where: { id } });
  } catch (err) {
    handleDbError(err);
  }
}

// ---------------------------------------------------------------------------
// Navigation (singleton row id="default")
// ---------------------------------------------------------------------------
export async function getNavigationConfig() {
  return prisma.navigationConfig.findUnique({ where: { id: "default" } });
}

export async function upsertNavigationConfig(input: NavigationInput) {
  return prisma.navigationConfig.upsert({
    where: { id: "default" },
    update: {
      brandName: input.brandName,
      headerLinks: input.headerLinks as Prisma.InputJsonValue,
      footerDescription: input.footerDescription,
      footerLinks: input.footerLinks as Prisma.InputJsonValue,
      socialLinks: input.socialLinks as Prisma.InputJsonValue,
      copyrightText: input.copyrightText,
    },
    create: {
      id: "default",
      brandName: input.brandName,
      headerLinks: input.headerLinks as Prisma.InputJsonValue,
      footerDescription: input.footerDescription,
      footerLinks: input.footerLinks as Prisma.InputJsonValue,
      socialLinks: input.socialLinks as Prisma.InputJsonValue,
      copyrightText: input.copyrightText,
    },
  });
}

// ---------------------------------------------------------------------------
// Bootstrap fetch for CRM dashboard (all 5 verified sections in one call)
// ---------------------------------------------------------------------------
export async function getCrmBootstrapData() {
  const [projects, experiences, services, testimonials, navigation] = await Promise.all([
    listProjects(),
    listExperiences(),
    listServices(),
    listTestimonials(),
    getNavigationConfig(),
  ]);
  return { projects, experiences, services, testimonials, navigation };
}
