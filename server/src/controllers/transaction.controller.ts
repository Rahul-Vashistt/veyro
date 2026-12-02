import type { Request, Response } from "express";
import {
  addTransaction,
  deleteTransactionById,
  deleteTransactionsByIds,
  getAllTransactions,
  updateTransactionById,
} from "../services/transaction.service.js";
import { AppError } from "../utils/AppError.js";
import { requireUserId } from "../utils/requireUserId.js";
import { parseIds, parseTransactionInput } from "../utils/validate.js";

export async function handleAddTransaction(req: Request, res: Response) {
  const userId = requireUserId(req);

  const input = parseTransactionInput(req.body);

  const transaction = await addTransaction(userId, input);

  return res.status(201).json({
    transaction,
  });
}

export async function handleGetAllTransactions(req: Request, res: Response) {
  const userId = requireUserId(req);

  const transactions = await getAllTransactions(userId);

  return res.status(200).json({
    allTransactions: transactions,
  });
}

export async function handleUpdateTransaction(req: Request, res: Response) {
  const userId = requireUserId(req);

  const { transactionId } = req.params;

  if (!transactionId) {
    throw new AppError("Invalid transaction", 400);
  }

  const input = parseTransactionInput(req.body);

  const transaction = await updateTransactionById(
    userId,
    transactionId as string,
    input,
  );

  return res.status(200).json({
    transaction,
  });
}

export async function handleDeleteOneTransaction(req: Request, res: Response) {
  const userId = requireUserId(req);

  const { transactionId } = req.params;

  if (!transactionId) {
    throw new AppError("Invalid transaction", 400);
  }

  await deleteTransactionById(userId, transactionId as string);

  return res.status(204).send();
}

export async function handleDeleteTransactions(req: Request, res: Response) {
  const userId = requireUserId(req);

  const ids = parseIds(req.body?.ids);

  const deletedCount = await deleteTransactionsByIds(userId, ids);

  return res.status(200).json({
    deletedCount,
  });
}
