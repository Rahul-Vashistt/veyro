import { createHash, randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import RefreshTokenModel from "../models/refreshToken.model.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

interface AccessPayload {
  sub: string;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateOpaqueToken(): string {
  return randomBytes(48).toString("base64url");
}

export function signAccessToken(userId: string): string {
  return jwt.sign({}, env.jwtSecret, {
    subject: userId,
    expiresIn: env.accessTokenTtlSeconds,
    algorithm: "HS256",
  });
}

export function verifyAccessToken(token: string): string {
  try {
    const decoded = jwt.verify(token, env.jwtSecret, {
      algorithms: ["HS256"],
    }) as AccessPayload;

    if (typeof decoded.sub !== "string" || !decoded.sub) {
      throw new AppError("Invalid token", 401);
    }

    return decoded.sub;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    throw new AppError("Invalid or expired token", 401);
  }
}

function refreshExpiry(): Date {
  return new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000);
}

export async function issueRefreshToken(
  userId: string,
  family: string = randomUUID(),
): Promise<string> {
  const raw = generateOpaqueToken();

  await RefreshTokenModel.create({
    user: userId,
    tokenHash: hashToken(raw),
    family,
    expiresAt: refreshExpiry(),
  });

  return raw;
}

export async function rotateRefreshToken(
  raw: string,
): Promise<{ userId: string; refreshToken: string }> {
  const stored = await RefreshTokenModel.findOne({ tokenHash: hashToken(raw) });

  if (!stored) {
    throw new AppError("Invalid session", 401);
  }

  if (stored.revokedAt) {
    await RefreshTokenModel.updateMany(
      { family: stored.family, revokedAt: { $exists: false } },
      { revokedAt: new Date() },
    );

    throw new AppError("Session expired. Please sign in again", 401);
  }

  if (stored.expiresAt.getTime() <= Date.now()) {
    throw new AppError("Session expired. Please sign in again", 401);
  }

  const claimed = await RefreshTokenModel.findOneAndUpdate(
    { _id: stored._id, revokedAt: { $exists: false } },
    { revokedAt: new Date() },
  );

  if (!claimed) {
    throw new AppError("Session expired. Please sign in again", 401);
  }

  const userId = stored.user.toString();
  const refreshToken = await issueRefreshToken(userId, stored.family);

  return { userId, refreshToken };
}

export async function revokeRefreshToken(raw: string): Promise<void> {
  await RefreshTokenModel.updateOne(
    { tokenHash: hashToken(raw), revokedAt: { $exists: false } },
    { revokedAt: new Date() },
  );
}

export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await RefreshTokenModel.updateMany(
    { user: userId, revokedAt: { $exists: false } },
    { revokedAt: new Date() },
  );
}
