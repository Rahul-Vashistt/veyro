import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const SKIP_REFRESH = new Set([
  "/auth/sign-in",
  "/auth/sign-up",
  "/auth/refresh",
  "/auth/sign-out",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
]);

let sessionExpiredHandler: (() => void) | null = null;
let refreshInFlight: Promise<void> | null = null;

export function onSessionExpired(handler: () => void) {
  sessionExpiredHandler = handler;
}

function refreshSession(): Promise<void> {
  refreshInFlight ??= api
    .post("/auth/refresh")
    .then(() => undefined)
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const url = config?.url ?? "";

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      SKIP_REFRESH.has(url)
    ) {
      return Promise.reject(error);
    }

    config._retried = true;

    try {
      await refreshSession();
    } catch {
      if (url !== "/user/me") {
        sessionExpiredHandler?.();
      }

      return Promise.reject(error);
    }

    return api(config);
  },
);

export default api;
