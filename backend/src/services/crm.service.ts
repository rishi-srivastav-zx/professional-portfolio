import { Prisma } from "@prisma/client";
import { prisma } from "../config/database.js";
import { AppError } from "../utils/appError.js";
import {
  enqueueSyncOutboxEvent,
  outboxWorker,
} from "./ai/ingestion/outbox-worker.service.js";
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
    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.project.count();
      const row = await tx.project.create({
        data: { ...input, order: input.order ?? count + 1 },
      });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "PROJECT",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return created;
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateProject(id: string, input: Partial<ProjectInput>) {
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.project.update({ where: { id }, data: input });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "PROJECT",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return updated;
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteProject(id: string) {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.project.delete({ where: { id } });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "PROJECT",
        entityId: id,
        operation: "DELETE",
      });
    });
    outboxWorker.nudge();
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
    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.experience.count();
      const order = input.order ?? count + 1;
      const row = await tx.experience.create({
        data: {
          ...input,
          number: input.number || String(order).padStart(2, "0"),
          order,
        },
      });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "EXPERIENCE",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return created;
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateExperience(id: string, input: Partial<ExperienceInput>) {
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.experience.update({ where: { id }, data: input });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "EXPERIENCE",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return updated;
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteExperience(id: string) {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.experience.delete({ where: { id } });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "EXPERIENCE",
        entityId: id,
        operation: "DELETE",
      });
    });
    outboxWorker.nudge();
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
    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.service.count();
      const order = input.order ?? count + 1;
      const row = await tx.service.create({
        data: {
          ...input,
          number: input.number || String(order).padStart(2, "0"),
          order,
        },
      });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "SERVICE",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return created;
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateService(id: string, input: Partial<ServiceInput>) {
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.service.update({ where: { id }, data: input });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "SERVICE",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return updated;
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteService(id: string) {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.service.delete({ where: { id } });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "SERVICE",
        entityId: id,
        operation: "DELETE",
      });
    });
    outboxWorker.nudge();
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
    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.testimonial.count();
      const row = await tx.testimonial.create({
        data: { ...input, order: input.order ?? count + 1 },
      });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "TESTIMONIAL",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return created;
  } catch (err) {
    handleDbError(err);
  }
}

export async function updateTestimonial(id: string, input: Partial<TestimonialInput>) {
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.testimonial.update({ where: { id }, data: input });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "TESTIMONIAL",
        entityId: row.id,
        operation: "UPSERT",
      });
      return row;
    });
    outboxWorker.nudge();
    return updated;
  } catch (err) {
    handleDbError(err);
  }
}

export async function deleteTestimonial(id: string) {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.testimonial.delete({ where: { id } });
      await enqueueSyncOutboxEvent(tx, {
        entityType: "TESTIMONIAL",
        entityId: id,
        operation: "DELETE",
      });
    });
    outboxWorker.nudge();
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
