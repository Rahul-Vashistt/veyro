import express from "express";
import {
  handleForgotPassword,
  handleRefresh,
  handleResendVerification,
  handleResetPassword,
  handleSignIn,
  handleSignOut,
  handleSignUp,
  handleVerifyEmail,
} from "../controllers/auth.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";
import { authLimiter, emailLimiter } from "../middlewares/rateLimit.middleware.js";

export const authRouter = express.Router();

authRouter.post("/sign-up", authLimiter, handleSignUp);
authRouter.post("/sign-in", authLimiter, handleSignIn);
authRouter.post("/refresh", handleRefresh);
authRouter.post("/sign-out", handleSignOut);

authRouter.post("/verify-email", authLimiter, handleVerifyEmail);
authRouter.post(
  "/resend-verification",
  emailLimiter,
  checkAuth,
  handleResendVerification,
);
authRouter.post("/forgot-password", emailLimiter, handleForgotPassword);
authRouter.post("/reset-password", authLimiter, handleResetPassword);
