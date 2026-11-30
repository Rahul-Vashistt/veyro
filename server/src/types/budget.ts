import type { Types } from "mongoose";
import type { ExpenseCategory } from "./transaction.js";

export interface Budget {
  _id: string;
  user: Types.ObjectId;
  category: ExpenseCategory;
  limit: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetInput {
  category: ExpenseCategory;
  limit: number;
}
