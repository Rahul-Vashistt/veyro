import { USER } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "./email.service.js";
import {
  generateOpaqueToken,
  hashToken,
  issueRefreshToken,
  revokeAllRefreshTokens,
  rotateRefreshToken,
  signAccessToken,
} from "./token.service.js";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;
const DUMMY_HASH = await hashPassword("veyro-timing-equalizer");

export async function findUserById(_id: string) {
  return USER.findById(_id);
}

async function startVerification(user: InstanceType<typeof USER>) {
  const token = generateOpaqueToken();

  await USER.updateOne(
    { _id: user._id },
    {
      verificationTokenHash: hashToken(token),
      verificationTokenExpiry: new Date(Date.now() + VERIFICATION_TTL_MS),
    },
  );

  try {
    await sendVerificationEmail(user.email, user.fullName, token);
  } catch (err) {
    console.error("Failed to send verification email:", err);
  }
}

export async function signUp(
  fullName: string,
  email: string,
  password: string,
) {
  const existing = await USER.exists({ email });

  if (existing) {
    throw new AppError("Email is already registered. Please log in", 409);
  }

  const user = await USER.create({
    fullName,
    email,
    password: await hashPassword(password),
  });

  await startVerification(user);
}

export async function signIn(email: string, password: string) {
  const user = await USER.findOne({ email }).select("+password");

  const valid = await comparePassword(password, user?.password ?? DUMMY_HASH);

  if (!user || !valid) {
    throw new AppError("Invalid email or password", 401);
  }

  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = await issueRefreshToken(user._id.toString());

  return { accessToken, refreshToken };
}

export async function refreshSession(rawRefreshToken: string) {
  const { userId, refreshToken } = await rotateRefreshToken(rawRefreshToken);

  const exists = await USER.exists({ _id: userId });

  if (!exists) {
    throw new AppError("Invalid session", 401);
  }

  return { accessToken: signAccessToken(userId), refreshToken };
}

export async function verifyEmail(token: string) {
  const result = await USER.updateOne(
    {
      verificationTokenHash: hashToken(token),
      verificationTokenExpiry: { $gt: new Date() },
    },
    {
      isVerified: true,
      $unset: { verificationTokenHash: 1, verificationTokenExpiry: 1 },
    },
  );

  if (result.matchedCount === 0) {
    throw new AppError("This link is invalid or has expired", 400);
  }
}

export async function resendVerification(userId: string) {
  const user = await USER.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.isVerified) {
    throw new AppError("Your email is already verified", 409);
  }

  await startVerification(user);
}

export async function requestPasswordReset(email: string) {
  const user = await USER.findOne({ email });

  if (!user) {
    return;
  }

  const token = generateOpaqueToken();

  await USER.updateOne(
    { _id: user._id },
    {
      passwordResetTokenHash: hashToken(token),
      passwordResetTokenExpiry: new Date(Date.now() + RESET_TTL_MS),
    },
  );

  try {
    await sendPasswordResetEmail(user.email, user.fullName, token);
  } catch (err) {
    console.error("Failed to send password reset email:", err);
  }
}

export async function resetPassword(token: string, password: string) {
  const filter = {
    passwordResetTokenHash: hashToken(token),
    passwordResetTokenExpiry: { $gt: new Date() },
  };

  const user = await USER.findOne(filter).select("_id");

  if (!user) {
    throw new AppError("This link is invalid or has expired", 400);
  }

  const result = await USER.updateOne(
    { _id: user._id, ...filter },
    {
      password: await hashPassword(password),
      $unset: { passwordResetTokenHash: 1, passwordResetTokenExpiry: 1 },
    },
  );

  if (result.matchedCount === 0) {
    throw new AppError("This link is invalid or has expired", 400);
  }

  await revokeAllRefreshTokens(user._id.toString());
}
