import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/token.service.js";
import { findUserById } from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";
import { ACCESS_COOKIE } from "../utils/cookies.js";

function extractToken(req: Request): string | null {
  const cookieToken: unknown = req.cookies?.[ACCESS_COOKIE];

  if (typeof cookieToken === "string" && cookieToken) {
    return cookieToken;
  }

  const header = req.headers.authorization;

  if (header?.startsWith("Bearer ")) {
    return header.slice(7) || null;
  }

  return null;
}

export async function checkAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const token = extractToken(req);

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const userId = verifyAccessToken(token);

  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  req.user = user;

  next();
}
