import crypto from "node:crypto";
import type { CookieOptions } from "express";
import type { UserRole } from "@prisma/client";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

const DURATION_MULTIPLIERS_MS: Record<string, number> = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

export const ACCESS_TOKEN_ALGORITHM = "HS256" as const;

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  type: "access";
}

export function parseDurationToMs(duration: string): number {
  const match = /^(\d+)(s|m|h|d)$/.exec(duration.trim());
  if (!match) {
    throw new Error(`Invalid duration format: "${duration}"`);
  }

  const value = Number(match[1]);
  const unit = match[2];
  return value * DURATION_MULTIPLIERS_MS[unit];
}

export function signAccessToken(payload: {
  userId: string;
  role: UserRole;
}): string {
  const tokenPayload: AccessTokenPayload = {
    sub: payload.userId,
    role: payload.role,
    type: "access",
  };

  const options: SignOptions = {
    algorithm: ACCESS_TOKEN_ALGORITHM,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign(tokenPayload, env.JWT_ACCESS_SECRET, options);
}

function isValidRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "USER";
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: [ACCESS_TOKEN_ALGORITHM],
  }) as JwtPayload | string;

  if (typeof decoded !== "object" || decoded === null) {
    throw new Error("Invalid token payload");
  }

  const { sub, role, type } = decoded;

  if (
    typeof sub !== "string" ||
    sub.trim().length === 0 ||
    type !== "access" ||
    !isValidRole(role)
  ) {
    throw new Error("Invalid token claims");
  }

  return { sub, role, type };
}

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: env.COOKIE_PATH,
    maxAge: parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN),
  };
}

export function getAuthCookieClearOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: env.COOKIE_PATH,
  };
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function getCsrfCookieOptions(): CookieOptions {
  return {
    httpOnly: false,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: env.COOKIE_PATH,
    maxAge: parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN),
  };
}

export function getCsrfCookieClearOptions(): CookieOptions {
  return {
    httpOnly: false,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: env.COOKIE_PATH,
  };
}
