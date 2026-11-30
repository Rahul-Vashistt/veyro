import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from "../../services/budget.service";
import type { BudgetInput } from "../../types/Budget";

const BUDGETS_KEY = ["budgets"];

export const useBudgets = () => {
  return useQuery({
    queryKey: BUDGETS_KEY,
    queryFn: getBudgets,
  });
};

export const useCreateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BudgetInput) => createBudget(data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
    },
  });
};

export const useUpdateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BudgetInput }) =>
      updateBudget(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
    },
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBudget(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
    },
  });
};
