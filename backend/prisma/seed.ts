import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../src/config/database.js";

const BCRYPT_SALT_ROUNDS = 12;

const adminSeedEnvSchema = z.object({
  ADMIN_EMAIL: z
    .string({ required_error: "ADMIN_EMAIL is required in backend/.env" })
    .trim()
    .toLowerCase()
    .email("ADMIN_EMAIL must be a valid email address")
    .max(254, "ADMIN_EMAIL is too long"),
  ADMIN_PASSWORD: z
    .string({ required_error: "ADMIN_PASSWORD is required in backend/.env" })
    .min(12, "ADMIN_PASSWORD must be at least 12 characters long")
    .max(128, "ADMIN_PASSWORD is too long"),
  ADMIN_NAME: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .transform((value) => value || "Admin"),
});

async function seedAdmin(): Promise<void> {
  const parsed = adminSeedEnvSchema.safeParse({
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_NAME: process.env.ADMIN_NAME,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues.map(
      (issue) => `  - ${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(`Invalid admin seed configuration:\n${issues.join("\n")}`);
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = parsed.data;

  const existingUser = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (existingUser) {
    if (existingUser.role !== "ADMIN") {
      throw new Error(
        `A non-ADMIN user already exists with email "${ADMIN_EMAIL}". Refusing to overwrite role.`,
      );
    }

    console.log(
      `[SEED] Admin account already exists (id: ${existingUser.id}, active: ${existingUser.isActive}). Skipping creation.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS);

  const createdAdmin = await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  console.log(
    `[SEED] Created initial ADMIN account (id: ${createdAdmin.id}, role: ${createdAdmin.role}, active: ${createdAdmin.isActive}).`,
  );
}

seedAdmin()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown error during seeding";
    console.error(`[SEED ERROR] ${message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("[SEED] Prisma Client disconnected.");
  });
