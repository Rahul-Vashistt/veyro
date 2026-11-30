import { create } from "zustand";
import type { User } from "../types/User";
import api from "../api/axios";
import { queryClient } from "../api/queryClient";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  checkAuth: () => Promise<void>;
  login: (user: User) => void;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  checkAuth: async () => {
    try {
      const response = await api.get("/user/me");

      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      console.error(err);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  login: (user) => {
    set({
      user,
      isAuthenticated: true,
    });
  },

  setUser: (user) => {
    set({ user });
  },

  logout: async () => {
    try {
      await api.post("/auth/sign-out");
    } finally {

      queryClient.clear();

      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },
}));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? "";

    if (status === 401 && !url.startsWith("/auth/") && url !== "/user/me") {
      queryClient.clear();
      useAuthStore.setState({ user: null, isAuthenticated: false });
    }

    return Promise.reject(error);
  },
);

export default useAuthStore;
