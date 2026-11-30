import api from "../api/axios";
import type { Budget, BudgetInput } from "../types/Budget";
import { toApiError } from "../utils/apiError";

export const getBudgets = async (): Promise<Budget[]> => {
  try {
    const res = await api.get("/budgets");

    return res.data.budgets ?? [];
  } catch (err) {
    throw toApiError(err, "Failed to load budgets");
  }
};

export const createBudget = async (data: BudgetInput) => {
  try {
    const res = await api.post("/budgets", data);

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to create budget");
  }
};

export const updateBudget = async (id: string, data: BudgetInput) => {
  try {
    const res = await api.patch(`/budgets/${id}`, data);

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to update budget");
  }
};

export const deleteBudget = async (id: string) => {
  try {
    return await api.delete(`/budgets/${id}`);
  } catch (err) {
    throw toApiError(err, "Failed to delete budget");
  }
};
