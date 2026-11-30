import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAllData, updateProfile } from "../../services/user.service";
import useAuthStore from "../../store/useAuth";

export const useUpdateProfile = () => {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (fullName: string) => updateProfile(fullName),

    onSuccess: (user) => {
      setUser(user);
    },
  });
};

export const useDeleteAllData = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAllData,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
};
