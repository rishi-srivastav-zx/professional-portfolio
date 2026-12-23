import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const backendDir = path.resolve(process.cwd(), "..", "backend");

async function main() {
  const dbMod = await import(pathToFileURL(path.join(backendDir, "src/config/database.ts")).href);
  const envMod = await import(pathToFileURL(path.join(backendDir, "src/config/env.ts")).href);
  const tokMod = await import(pathToFileURL(path.join(backendDir, "src/utils/token.utils.ts")).href);

  const admin = await dbMod.prisma.user.findFirst({
    where: { role: "ADMIN", isActive: true },
    select: { id: true, role: true },
  });
  if (!admin) throw new Error("No active ADMIN user found");
  const accessToken = tokMod.signAccessToken({ userId: admin.id, role: admin.role });
  process.stdout.write(
    JSON.stringify({
      accessToken,
      cookieName: envMod.env.COOKIE_NAME,
      csrfCookieName: envMod.env.CSRF_COOKIE_NAME,
    }),
  );
  await dbMod.prisma.$disconnect();
}

void createRequire;
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
