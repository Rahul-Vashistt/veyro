import type { Request } from "express";
import { AppError } from "./AppError.js";

export function requireUserId(req: Request): string {
  const id = req.user?._id?.toString();

  if (!id) {
    throw new AppError("Authentication required", 401);
  }

  return id;
}
