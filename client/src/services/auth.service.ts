import api from "../api/axios";
import { toApiError } from "../utils/apiError";

interface SignupData {
  fullName: string;
  email: string;
  password: string;
}

interface SigninData {
  email: string;
  password: string;
}

interface ResetPasswordData {
  token: string;
  password: string;
}

export const signup = async (data: SignupData) => {
  try {
    await api.post("/auth/sign-up", data);
  } catch (err) {
    throw toApiError(err, "Signup failed");
  }
};

export const signin = async (data: SigninData) => {
  try {
    await api.post("/auth/sign-in", data);
  } catch (err) {
    throw toApiError(err, "Signin failed");
  }
};

export const forgotPassword = async (email: string) => {
  try {
    await api.post("/auth/forgot-password", { email });
  } catch (err) {
    throw toApiError(err, "Could not send the reset email");
  }
};

export const resetPassword = async (data: ResetPasswordData) => {
  try {
    await api.post("/auth/reset-password", data);
  } catch (err) {
    throw toApiError(err, "Could not reset your password");
  }
};

export const verifyEmail = async (token: string) => {
  try {
    await api.post("/auth/verify-email", { token });
  } catch (err) {
    throw toApiError(err, "Could not verify your email");
  }
};

export const resendVerification = async () => {
  try {
    await api.post("/auth/resend-verification");
  } catch (err) {
    throw toApiError(err, "Could not send the verification email");
  }
};
