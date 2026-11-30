import mongoose from "mongoose";
import TransactionModel from "../models/transaction.model.js";

import type {
  CreateTransactionInput,
  Transaction,
} from "../types/transaction.js";
import { AppError } from "../utils/AppError.js";

function assertValidId(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid transaction ID", 400);
  }
}

export async function addTransaction(
  userId: string,
  data: CreateTransactionInput,
): Promise<Transaction> {
  const transaction = await TransactionModel.create({ ...data, user: userId });

  return transaction;
}

export async function getAllTransactions(
  userId: string,
): Promise<Transaction[]> {
  return TransactionModel.find({ user: userId }).sort({
    transactionDate: -1,
    createdAt: -1,
  });
}

export async function updateTransactionById(
  userId: string,
  id: string,
  data: CreateTransactionInput,
): Promise<Transaction> {
  assertValidId(id);

  const transaction = await TransactionModel.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true },
  );

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  return transaction;
}

export async function deleteTransactionById(userId: string, id: string) {
  assertValidId(id);

  const result = await TransactionModel.deleteOne({ _id: id, user: userId });

  if (result.deletedCount === 0) {
    throw new AppError("Transaction not found", 404);
  }
}

export async function deleteTransactionsByIds(userId: string, ids: string[]) {
  const invalidIds = ids.filter((id) => !mongoose.isValidObjectId(id));

  if (invalidIds.length > 0) {
    throw new AppError("One or more invalid transaction IDs", 400);
  }

  const result = await TransactionModel.deleteMany({
    _id: { $in: ids },
    user: userId,
  });

  if (result.deletedCount === 0) {
    throw new AppError("Transactions not found", 404);
  }

  return result.deletedCount;
}
