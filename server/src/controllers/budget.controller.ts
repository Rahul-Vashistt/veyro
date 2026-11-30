import type { Request, Response } from "express";
import {
  addBudget,
  deleteBudgetById,
  getAllBudgets,
  updateBudgetById,
} from "../services/budget.service.js";
import { AppError } from "../utils/AppError.js";
import { requireUserId } from "../utils/requireUserId.js";
import { parseBudgetInput } from "../utils/validate.js";

export async function handleGetBudgets(req: Request, res: Response) {
  const userId = requireUserId(req);

  const budgets = await getAllBudgets(userId);

  return res.status(200).json({ budgets });
}

export async function handleAddBudget(req: Request, res: Response) {
  const userId = requireUserId(req);

  const budget = await addBudget(userId, parseBudgetInput(req.body));

  return res.status(201).json({ budget });
}

export async function handleUpdateBudget(req: Request, res: Response) {
  const userId = requireUserId(req);

  const { budgetId } = req.params;

  if (!budgetId) {
    throw new AppError("Invalid budget", 400);
  }

  const budget = await updateBudgetById(
    userId,
    budgetId as string,
    parseBudgetInput(req.body),
  );

  return res.status(200).json({ budget });
}

export async function handleDeleteBudget(req: Request, res: Response) {
  const userId = requireUserId(req);

  const { budgetId } = req.params;

  if (!budgetId) {
    throw new AppError("Invalid budget", 400);
  }

  await deleteBudgetById(userId, budgetId as string);

  return res.status(204).send();
}
