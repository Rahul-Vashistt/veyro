import type { Request, Response } from "express";
import {
  refreshSession,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  signIn,
  signUp,
  verifyEmail,
} from "../services/auth.service.js";
import { revokeRefreshToken } from "../services/token.service.js";
import { AppError } from "../utils/AppError.js";
import {
  clearAuthCookies,
  REFRESH_COOKIE,
  setAuthCookies,
} from "../utils/cookies.js";
import { requireUserId } from "../utils/requireUserId.js";
import {
  parseEmailInput,
  parseResetPasswordInput,
  parseSignInInput,
  parseSignUpInput,
  parseToken,
} from "../utils/validate.js";

export async function handleSignUp(req: Request, res: Response) {
  const { fullName, email, password } = parseSignUpInput(req.body);

  await signUp(fullName, email, password);

  return res.status(201).json({
    message: "Account created. Check your email to verify your address",
  });
}

export async function handleSignIn(req: Request, res: Response) {
  const { email, password } = parseSignInInput(req.body);

  const { accessToken, refreshToken } = await signIn(email, password);

  setAuthCookies(res, accessToken, refreshToken);

  return res.status(200).json({ message: "Login successful" });
}

export async function handleRefresh(req: Request, res: Response) {
  const raw: unknown = req.cookies?.[REFRESH_COOKIE];

  if (typeof raw !== "string" || !raw) {
    clearAuthCookies(res);
    throw new AppError("Authentication required", 401);
  }

  try {
    const { accessToken, refreshToken } = await refreshSession(raw);

    setAuthCookies(res, accessToken, refreshToken);

    return res.status(200).json({ message: "Session refreshed" });
  } catch (err) {
    clearAuthCookies(res);
    throw err;
  }
}

export async function handleSignOut(req: Request, res: Response) {
  const raw: unknown = req.cookies?.[REFRESH_COOKIE];

  if (typeof raw === "string" && raw) {
    await revokeRefreshToken(raw);
  }

  clearAuthCookies(res);

  return res.status(200).json({ message: "Signout successful" });
}

export async function handleVerifyEmail(req: Request, res: Response) {
  await verifyEmail(parseToken(req.body?.token));

  return res.status(200).json({ message: "Email verified" });
}

export async function handleResendVerification(req: Request, res: Response) {
  await resendVerification(requireUserId(req));

  return res.status(200).json({ message: "Verification email sent" });
}

export async function handleForgotPassword(req: Request, res: Response) {
  await requestPasswordReset(parseEmailInput(req.body));

  return res.status(200).json({
    message: "If that email is registered, a reset link is on its way",
  });
}

export async function handleResetPassword(req: Request, res: Response) {
  const { token, password } = parseResetPasswordInput(req.body);

  await resetPassword(token, password);

  return res.status(200).json({ message: "Password updated. Please sign in" });
}
