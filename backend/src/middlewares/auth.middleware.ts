import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database.js";
import { env } from "../config/env.js";
import { SAFE_USER_SELECT } from "../services/auth.service.js";
import { logger, sanitizeErrorMessage } from "../utils/logger.js";
import { verifyAccessToken } from "../utils/token.utils.js";

const UNAUTHORIZED_RESPONSE = {
  success: false,
  message: "Authentication required",
} as const;

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[env.COOKIE_NAME];

    if (typeof token !== "string" || token.trim().length === 0) {
      res.status(401).json(UNAUTHORIZED_RESPONSE);
      return;
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      res.status(401).json(UNAUTHORIZED_RESPONSE);
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: SAFE_USER_SELECT,
    });

    if (!user || !user.isActive) {
      res.status(401).json(UNAUTHORIZED_RESPONSE);
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error(
      `Authentication middleware database error: ${sanitizeErrorMessage(error)}`,
    );
    res.status(503).json({
      success: false,
      message: "Authentication service temporarily unavailable",
    });
  }
}
