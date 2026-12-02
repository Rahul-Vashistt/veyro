import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

function hasStringType(err: unknown, type: string): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type: unknown }).type === type
  );
}

export function notFoundMiddleware(req: Request, res: Response) {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  if (hasStringType(err, "entity.parse.failed")) {
    return res.status(400).json({
      success: false,
      message: "Request body is not valid JSON",
    });
  }

  if (hasStringType(err, "entity.too.large")) {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const firstMessage = Object.values(err.errors)[0]?.message;

    return res.status(400).json({
      success: false,
      message: firstMessage ?? "Invalid data",
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: "Invalid data",
    });
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === 11000
  ) {
    return res.status(409).json({
      success: false,
      message: "That record already exists",
    });
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again",
  });
}
