import api from "../api/axios";
import type { CreateTransaction, Transaction } from "../types/Transaction";
import { toApiError } from "../utils/apiError";

export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const res = await api.get("/transactions");

    return res.data.allTransactions ?? [];
  } catch (err) {
    throw toApiError(err, "Failed to load transactions");
  }
};

export const createTransaction = async (data: CreateTransaction) => {
  try {
    const res = await api.post("/transactions", data);

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to save transaction");
  }
};

export const updateTransaction = async (
  id: string,
  data: CreateTransaction,
) => {
  try {
    const res = await api.patch(`/transactions/${id}`, data);

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to update transaction");
  }
};

export const deleteTransaction = async (id: string) => {
  try {
    return await api.delete(`/transactions/${id}`);
  } catch (err) {
    throw toApiError(err, "Failed to delete transaction");
  }
};

export const deleteTransactions = async (ids: string[]) => {
  try {
    const res = await api.delete("/transactions", {
      data: {
        ids: ids,
      },
    });

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to delete transactions");
  }
};
