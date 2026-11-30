import type { BudgetState } from "./finance";

export const BUDGET_STATE_STYLES: Record<
  BudgetState,
  { label: string; color: string; barColor: string }
> = {
  "on-track": {
    label: "On track",
    color: "text-emerald-700 dark:text-emerald-400",
    barColor: "bg-emerald-600",
  },
  moderate: {
    label: "Moderate spending",
    color: "text-slate-600 dark:text-slate-400",
    barColor: "bg-slate-500",
  },
  approaching: {
    label: "Approaching limit",
    color: "text-amber-700 dark:text-amber-400",
    barColor: "bg-amber-600",
  },
  near: {
    label: "Near limit",
    color: "text-amber-800 dark:text-amber-400",
    barColor: "bg-amber-700",
  },
  reached: {
    label: "Limit reached",
    color: "text-red-600 dark:text-red-400",
    barColor: "bg-red-500",
  },
  over: {
    label: "Over budget",
    color: "text-red-600 dark:text-red-400",
    barColor: "bg-red-500",
  },
};
