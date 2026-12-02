import { create } from "zustand";
import { persist } from "zustand/middleware";

export const CURRENCIES = {
  INR: { label: "Indian Rupee (INR)", locale: "en-IN" },
  USD: { label: "US Dollar (USD)", locale: "en-US" },
  EUR: { label: "Euro (EUR)", locale: "en-IE" },
  GBP: { label: "British Pound (GBP)", locale: "en-GB" },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

interface PreferencesState {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      currency: "INR",
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: "veyro-preferences",
      merge: (persisted, current) => {
        const stored = (persisted as Partial<PreferencesState> | undefined)
          ?.currency;

        return {
          ...current,
          currency: stored && stored in CURRENCIES ? stored : current.currency,
        };
      },
    },
  ),
);

export default usePreferences;
