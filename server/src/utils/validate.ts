import {
  categories,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
  type CreateTransactionInput,
  type ExpenseCategory,
  type PaymentMethod,
  type Category,
  type TransactionType,
} from "../types/transaction.js";
import type { BudgetInput } from "../types/budget.js";
import { AppError } from "./AppError.js";

const MAX_AMOUNT = 1_000_000_000_000;
const MAX_DESCRIPTION_LENGTH = 120;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function asRecord(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError("Request body is required", 400);
  }

  return body as Record<string, unknown>;
}

export function parseAmount(value: unknown, label = "Amount"): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new AppError(`${label} must be a valid number`, 400);
  }

  if (value <= 0) {
    throw new AppError(`${label} must be greater than 0`, 400);
  }

  if (value > MAX_AMOUNT) {
    throw new AppError(`${label} is too large`, 400);
  }

  return Math.round(value * 100) / 100;
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseTransactionInput(body: unknown): CreateTransactionInput {
  const data = asRecord(body);

  const description =
    typeof data.description === "string" ? data.description.trim() : "";

  if (!description) {
    throw new AppError("Description cannot be blank", 400);
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new AppError(
      `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer`,
      400,
    );
  }

  const transactionType = data.transactionType;

  if (
    typeof transactionType !== "string" ||
    !(TRANSACTION_TYPES as readonly string[]).includes(transactionType)
  ) {
    throw new AppError("Transaction type must be Income or Expense", 400);
  }

  const type = transactionType as TransactionType;

  const category = data.category;

  if (
    typeof category !== "string" ||
    !(categories[type] as readonly string[]).includes(category)
  ) {
    throw new AppError(`Invalid category for an ${type.toLowerCase()}`, 400);
  }

  const paymentMethod = data.paymentMethod;

  if (
    typeof paymentMethod !== "string" ||
    !(PAYMENT_METHODS as readonly string[]).includes(paymentMethod)
  ) {
    throw new AppError("Invalid payment method", 400);
  }

  const transactionDate = data.transactionDate;

  if (typeof transactionDate !== "string" || !isValidDateString(transactionDate)) {
    throw new AppError("Transaction date must be a valid YYYY-MM-DD date", 400);
  }

  return {
    description,
    category: category as Category,
    paymentMethod: paymentMethod as PaymentMethod,
    transactionType: type,
    amount: parseAmount(data.amount),
    transactionDate,
  };
}

export function parseBudgetInput(body: unknown): BudgetInput {
  const data = asRecord(body);

  const category = data.category;

  if (
    typeof category !== "string" ||
    !(categories.Expense as readonly string[]).includes(category)
  ) {
    throw new AppError("Budgets can only be set for expense categories", 400);
  }

  return {
    category: category as ExpenseCategory,
    limit: parseAmount(data.limit, "Budget limit"),
  };
}

export function parseFullName(body: unknown): string {
  const data = asRecord(body);

  const fullName =
    typeof data.fullName === "string" ? data.fullName.trim() : "";

  if (!fullName) {
    throw new AppError("Full name cannot be blank", 400);
  }

  if (fullName.length > 80) {
    throw new AppError("Full name must be 80 characters or fewer", 400);
  }

  return fullName;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 128;
const MAX_BULK_IDS = 500;

export function parseEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (!email) {
    throw new AppError("Email cannot be blank", 400);
  }

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    throw new AppError("Enter a valid email address", 400);
  }

  return email;
}

export function parseNewPassword(value: unknown): string {
  if (typeof value !== "string" || !value) {
    throw new AppError("Password cannot be blank", 400);
  }

  if (value.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  if (value.length > MAX_PASSWORD_LENGTH) {
    throw new AppError(
      `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer`,
      400,
    );
  }

  if (!/[A-Z]/.test(value) || !/\d/.test(value)) {
    throw new AppError(
      "Password needs one uppercase letter and one number",
      400,
    );
  }

  return value;
}

function parseExistingPassword(value: unknown): string {
  if (typeof value !== "string" || !value) {
    throw new AppError("Password cannot be blank", 400);
  }

  if (value.length > MAX_PASSWORD_LENGTH) {
    throw new AppError("Invalid email or password", 401);
  }

  return value;
}

export function parseSignUpInput(body: unknown) {
  const data = asRecord(body);

  return {
    fullName: parseFullName(data),
    email: parseEmail(data.email),
    password: parseNewPassword(data.password),
  };
}

export function parseSignInInput(body: unknown) {
  const data = asRecord(body);

  return {
    email: parseEmail(data.email),
    password: parseExistingPassword(data.password),
  };
}

export function parseEmailInput(body: unknown): string {
  return parseEmail(asRecord(body).email);
}

export function parseToken(value: unknown): string {
  if (typeof value !== "string" || value.length < 20 || value.length > 200) {
    throw new AppError("This link is invalid or has expired", 400);
  }

  return value;
}

export function parseResetPasswordInput(body: unknown) {
  const data = asRecord(body);

  return {
    token: parseToken(data.token),
    password: parseNewPassword(data.password),
  };
}

export function parseIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new AppError("Invalid transactions", 400);
  }

  if (value.length > MAX_BULK_IDS) {
    throw new AppError(
      `You can delete at most ${MAX_BULK_IDS} transactions at once`,
      400,
    );
  }

  if (!value.every((id) => typeof id === "string")) {
    throw new AppError("Invalid transactions", 400);
  }

  return value as string[];
}
