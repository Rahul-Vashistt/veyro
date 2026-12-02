import type { Document } from "mongoose";

export interface User extends Document {
  fullName: string;
  email: string;
  password: string;
  isVerified: boolean;
  verificationTokenHash?: string | undefined;
  verificationTokenExpiry?: Date | undefined;
  passwordResetTokenHash?: string | undefined;
  passwordResetTokenExpiry?: Date | undefined;
  createdAt: Date;
  updatedAt: Date;
}
