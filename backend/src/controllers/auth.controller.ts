import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { loginUser } from "../services/auth.service.js";
import {
  generateCsrfToken,
  getAuthCookieClearOptions,
  getAuthCookieOptions,
  getCsrfCookieClearOptions,
  getCsrfCookieOptions,
} from "../utils/token.utils.js";
import { loginSchema } from "../validators/auth.validator.js";

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    const { user, accessToken } = await loginUser(parsed.data);
    const csrfToken = generateCsrfToken();

    res.cookie(env.COOKIE_NAME, accessToken, getAuthCookieOptions());
    res.cookie(env.CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(env.COOKIE_NAME, getAuthCookieClearOptions());
  res.clearCookie(env.CSRF_COOKIE_NAME, getCsrfCookieClearOptions());

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
}

export function getMe(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role,
      isActive: req.user.isActive,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    },
  });
}
