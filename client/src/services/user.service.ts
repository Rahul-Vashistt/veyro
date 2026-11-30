import api from "../api/axios";
import type { User } from "../types/User";
import { toApiError } from "../utils/apiError";

export const updateProfile = async (fullName: string): Promise<User> => {
  try {
    const res = await api.patch("/user/me", { fullName });

    return res.data.user;
  } catch (err) {
    throw toApiError(err, "Failed to update profile");
  }
};

export const deleteAllData = async (): Promise<{
  deletedTransactions: number;
  deletedBudgets: number;
}> => {
  try {
    const res = await api.delete("/user/data");

    return res.data;
  } catch (err) {
    throw toApiError(err, "Failed to delete data");
  }
};
