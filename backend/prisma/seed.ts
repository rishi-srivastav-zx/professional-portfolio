import "dotenv/config";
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
    .min(8, "ADMIN_PASSWORD must be at least 8 characters long")
    .max(128, "ADMIN_PASSWORD is too long"),
  ADMIN_NAME: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional(),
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
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS);

  const userWithTargetEmail = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  if (userWithTargetEmail && userWithTargetEmail.role !== "ADMIN") {
    throw new Error(
      `A non-ADMIN user already exists with email "${ADMIN_EMAIL}". Refusing to overwrite role.`,
    );
  }

  const existingAdmin =
    userWithTargetEmail ??
    (await prisma.user.findFirst({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    }));

  if (existingAdmin) {
    const updatedAdmin = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email: ADMIN_EMAIL,
        passwordHash,
        role: "ADMIN",
        isActive: true,
        ...(ADMIN_NAME ? { name: ADMIN_NAME } : {}),
      },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    console.log(
      `[SEED] Updated existing ADMIN account (id: ${updatedAdmin.id}, email: ${updatedAdmin.email}, role: ${updatedAdmin.role}, active: ${updatedAdmin.isActive}).`,
    );
    return;
  }

  const createdAdmin = await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME || "Admin",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  console.log(
    `[SEED] Created initial ADMIN account (id: ${createdAdmin.id}, email: ${createdAdmin.email}, role: ${createdAdmin.role}, active: ${createdAdmin.isActive}).`,
  );
}

async function seedPortfolioSections(): Promise<void> {
  const experienceCount = await prisma.experience.count();
  if (experienceCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          number: "01",
          organization: "Experience",
          title: "Adxventure India — Full Stack Engineer",
          year: "Jan 2026 - Present",
          backgroundImage: "/assets/images/thumbs/feature-three-thumb1.jpg",
          isCurrent: true,
          order: 1,
        },
        {
          number: "02",
          organization: "Education",
          title: "Hemvati Nandan Bahuguna Garhwal University (HNBGU) — Bachelor's degree",
          year: "2023 - 2026",
          backgroundImage: "/assets/images/thumbs/portfolio-two-thumb1.jpg",
          isCurrent: false,
          order: 2,
        },
        {
          number: "03",
          organization: "Certificate",
          title: "Deloitte Australia — Data Analytics Job Simulation",
          year: "Verified",
          backgroundImage: "/assets/images/thumbs/portfolio-two-thumb3.jpg",
          isCurrent: false,
          order: 3,
        },
        {
          number: "04",
          organization: "Full Stack",
          title: "Adxventure — 4-Month Internship in Full Stack Development",
          year: "Jan 2026 - May 2026",
          backgroundImage: "/assets/images/thumbs/adxventure-internship-cert.png",
          isCurrent: false,
          order: 4,
        },
        {
          number: "05",
          organization: "Full Stack Course",
          title: "DSOM — 6-Month MERN Full Stack Course",
          year: "Apr 2025 - Sep 2025",
          backgroundImage: "/assets/images/thumbs/dsom-mern-cert.png",
          isCurrent: false,
          order: 5,
        },
      ],
    });
    console.log("[SEED] Seeded 5 Experience entries into PostgreSQL.");
  } else {
    console.log(`[SEED] Skipped Experience seed (${experienceCount} entries already exist).`);
  }

  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          number: "01",
          title: "Full Stack Web Development",
          description:
            "Building complete, scalable and responsive web applications with modern frontend and backend technologies.",
          icon: "Layers",
          thumbnail: "/assets/images/thumbs/service-fullstack-bright.jpg",
          thumbAlt:
            "Bright orange and coral 3D flowing architectural ribbon sculpture representing layered full stack web development",
          alignRight: false,
          features: ["React.js", "Next.js", "TypeScript", "JavaScript"],
          visible: true,
          order: 1,
        },
        {
          number: "02",
          title: "Backend Development & REST APIs",
          description:
            "Developing structured backend systems, REST APIs, database integrations and secure server-side functionality.",
          icon: "Server",
          thumbnail: "/assets/images/thumbs/service-backend-api-bright.jpg",
          thumbAlt:
            "Warm cream, beige, and champagne 3D architectural columns connected by translucent glass conduits representing backend systems and REST APIs",
          alignRight: true,
          features: ["Node.js", "Express.js", "REST APIs", "MongoDB", "PostgreSQL"],
          visible: true,
          order: 2,
        },
        {
          number: "03",
          title: "Admin Dashboards & Authentication",
          description:
            "Creating functional admin panels, user management systems, role-based access control and data-driven dashboards.",
          icon: "LayoutDashboard",
          thumbnail: "/assets/images/thumbs/service-dashboards-auth-bright.jpg",
          thumbAlt:
            "Bright lavender, pastel pink, and sky-blue light-mode admin dashboard UI with analytics charts, user management table, and passkey security verification card",
          alignRight: false,
          features: [
            "React.js",
            "Next.js",
            "JWT Authentication",
            "Role-Based Access",
            "Database Integration",
          ],
          visible: true,
          order: 3,
        },
        {
          number: "04",
          title: "Responsive UI & Frontend Development",
          description:
            "Transforming designs into responsive, accessible and interactive web interfaces with smooth user experiences.",
          icon: "MonitorSmartphone",
          thumbnail: "/assets/images/thumbs/service-frontend-ui-bright.jpg",
          thumbAlt:
            "Sky blue, mint, and cream studio showcase of a responsive light-mode web interface across desktop browser and smartphone screens",
          alignRight: true,
          features: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript", "Framer Motion"],
          visible: true,
          order: 4,
        },
      ],
    });
    console.log("[SEED] Seeded 4 Service entries into PostgreSQL.");
  } else {
    console.log(`[SEED] Skipped Service seed (${serviceCount} entries already exist).`);
  }
}

async function main(): Promise<void> {
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await seedAdmin();
  } else {
    console.log("[SEED] Skipped ADMIN seed (ADMIN_EMAIL / ADMIN_PASSWORD not set in env).");
  }
  await seedPortfolioSections();
}

main()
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
