import bcrypt from "bcryptjs";
import { prisma } from "../config/database.js";
import type { AuthenticatedUser } from "../types/express.js";
import { AppError } from "../utils/appError.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";
import { signAccessToken } from "../utils/token.utils.js";

export const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

// Precomputed valid bcrypt hash (cost 10) for constant-time comparison when a user is not found.
const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8uW7u5C4H0wC7sW6wB7uW7uW7uW7u.";

export const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

export interface AuthUserRepository {
  findByEmail(email: string): Promise<
    | (AuthenticatedUser & {
        passwordHash: string;
      })
    | null
  >;
}

const defaultUserRepository: AuthUserRepository = {
  findByEmail: (email: string) =>
    prisma.user.findUnique({
      where: { email },
      select: {
        ...SAFE_USER_SELECT,
        passwordHash: true,
      },
    }),
};

export interface LoginResult {
  user: AuthenticatedUser;
  accessToken: string;
}

export async function loginUser(
  credentials: { email: string; password: string },
  userRepository: AuthUserRepository = defaultUserRepository,
): Promise<LoginResult> {
  const normalizedEmail = credentials.email.trim().toLowerCase();

  let userRecord:
    | (AuthenticatedUser & {
        passwordHash: string;
      })
    | null;

  try {
    userRecord = await userRepository.findByEmail(normalizedEmail);
  } catch (error) {
    logger.error(
      `Database error during login lookup: ${sanitizeErrorMessage(error)}`,
    );
    throw new AppError("Authentication service temporarily unavailable", 503);
  }

  // Always run bcrypt.compare to minimize timing differences between
  // existing and non-existing email addresses (anti-enumeration).
  const hashToVerify = userRecord?.passwordHash ?? DUMMY_PASSWORD_HASH;
  const isPasswordValid = await bcrypt.compare(
    credentials.password,
    hashToVerify,
  );

  if (!userRecord || !isPasswordValid || !userRecord.isActive) {
    throw new AppError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const { passwordHash: _passwordHash, ...safeUser } = userRecord;

  const accessToken = signAccessToken({
    userId: safeUser.id,
    role: safeUser.role,
  });

  return {
    user: safeUser,
    accessToken,
  };
}
