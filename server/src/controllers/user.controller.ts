import type { Request, Response } from "express";
import BudgetModel from "../models/budget.model.js";
import TransactionModel from "../models/transaction.model.js";
import { USER } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import { requireUserId } from "../utils/requireUserId.js";
import { parseFullName } from "../utils/validate.js";

function toPublicUser(user: {
  _id: unknown;
  fullName: string;
  email: string;
  isVerified: boolean;
}) {
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    isVerified: user.isVerified,
  };
}

export async function handleGetMe(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  return res.status(200).json({ user: toPublicUser(req.user) });
}

export async function handleUpdateMe(req: Request, res: Response) {
  const userId = requireUserId(req);

  const fullName = parseFullName(req.body);

  const user = await USER.findByIdAndUpdate(
    userId,
    { fullName },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return res.status(200).json({ user: toPublicUser(user) });
}

export async function handleDeleteMyData(req: Request, res: Response) {
  const userId = requireUserId(req);

  const [transactions, budgets] = await Promise.all([
    TransactionModel.deleteMany({ user: userId }),
    BudgetModel.deleteMany({ user: userId }),
  ]);

  return res.status(200).json({
    deletedTransactions: transactions.deletedCount,
    deletedBudgets: budgets.deletedCount,
  });
}
