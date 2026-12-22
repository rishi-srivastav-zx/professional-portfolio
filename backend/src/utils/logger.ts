const DIVIDER = "========================================";

export function sanitizeErrorMessage(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unknown error";

  // Strip any PostgreSQL connection URI and keep a concise, secret-free summary
  const redacted = raw.replace(
    /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
    "[REDACTED_DATABASE_URL]",
  );

  const firstMeaningfulLine =
    redacted
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(
        (line) =>
          line.length > 0 &&
          !line.startsWith("Invalid `prisma.") &&
          !line.startsWith("at "),
      ) ?? "Database error occurred";

  return firstMeaningfulLine.length > 180
    ? `${firstMeaningfulLine.slice(0, 177)}...`
    : firstMeaningfulLine;
}

export const logger = {
  divider(): void {
    console.log(DIVIDER);
  },
  banner(title: string): void {
    console.log(DIVIDER);
    console.log(`        ${title}`);
    console.log(DIVIDER);
  },
  blank(): void {
    console.log("");
  },
  info(message: string): void {
    console.log(`[INFO] ${message}`);
  },
  success(message: string): void {
    console.log(`[SUCCESS] ${message}`);
  },
  warn(message: string): void {
    console.warn(`[WARNING] ${message}`);
  },
  error(message: string): void {
    console.error(`[ERROR] ${message}`);
  },
};
