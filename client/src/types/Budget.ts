import type { ExpenseCategory } from "./Transaction";

export interface Budget {
  _id: string;
  category: ExpenseCategory;

  limit: number;
  createdAt: string;
  updatedAt: string;
}

export type BudgetInput = Pick<Budget, "category" | "limit">;
