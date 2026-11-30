import axios from "axios";

export function toApiError(err: unknown, fallback: string): Error {
  if (axios.isAxiosError(err)) {
    return new Error(err.response?.data?.message || fallback, { cause: err });
  }

  return new Error(fallback, { cause: err });
}
