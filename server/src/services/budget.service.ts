import mongoose from "mongoose";
import BudgetModel from "../models/budget.model.js";
import type { Budget, BudgetInput } from "../types/budget.js";
import { AppError } from "../utils/AppError.js";

function assertValidId(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid budget ID", 400);
  }
}

export async function getAllBudgets(userId: string): Promise<Budget[]> {
  return BudgetModel.find({ user: userId }).sort({ category: 1 });
}

export async function addBudget(
  userId: string,
  data: BudgetInput,
): Promise<Budget> {
  const exists = await BudgetModel.exists({
    user: userId,
    category: data.category,
  });

  if (exists) {
    throw new AppError(`A budget for ${data.category} already exists`, 409);
  }

  return BudgetModel.create({ ...data, user: userId });
}

export async function updateBudgetById(
  userId: string,
  id: string,
  data: BudgetInput,
): Promise<Budget> {
  assertValidId(id);

  const clash = await BudgetModel.exists({
    user: userId,
    category: data.category,
    _id: { $ne: id },
  });

  if (clash) {
    throw new AppError(`A budget for ${data.category} already exists`, 409);
  }

  const budget = await BudgetModel.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true },
  );

  if (!budget) {
    throw new AppError("Budget not found", 404);
  }

  return budget;
}

export async function deleteBudgetById(userId: string, id: string) {
  assertValidId(id);

  const result = await BudgetModel.deleteOne({ _id: id, user: userId });

  if (result.deletedCount === 0) {
    throw new AppError("Budget not found", 404);
  }
}
