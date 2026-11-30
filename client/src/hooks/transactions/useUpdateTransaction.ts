import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTransaction } from "../../services/transaction.service";
import type { CreateTransaction } from "../../types/Transaction";

export const useUpdateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateTransaction }) =>
      updateTransaction(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });
    },
  });
};
