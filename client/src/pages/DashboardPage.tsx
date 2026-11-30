import DashboardHeader from "../features/dashboard/DashboardHeader";

import { SpendingOverview } from "../features/dashboard/SpendingOverview";
import RecentTransactions from "../features/dashboard/RecentTransactions";
import { Stats } from "../features/dashboard/Stats";
import BudgetOverview from "../features/dashboard/BudgetOverview";
import SpendingBreakdown from "../features/dashboard/SpendingBreakdown";
import SmartInsight from "../features/dashboard/SmartInsight";

import { useTransactions } from "../hooks/transactions/useGetTransactions";
import { useBudgets } from "../hooks/budgets/useBudgets";
import { computeBudgetProgress, getMonthRef } from "../utils/finance";
import { buildInsight } from "../utils/insights";

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5 px-5 pt-10">
      <div className="h-32 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800"
          />
        ))}
      </div>

      <div className="h-96 animate-pulse rounded-xl bg-zinc-200 dark:bg-slate-800" />
    </div>
  );
}

export default function DashboardPage() {
  const {
    data: transactions = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTransactions();

  const budgetsQuery = useBudgets();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper">
        <DashboardSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper px-5 dark:bg-slate-950">
        <p className="text-sm text-red-600 dark:text-red-400">
          {error?.message ?? "Something went wrong"}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-85"
        >
          Try again
        </button>
      </div>
    );
  }

  const progress = computeBudgetProgress(
    budgetsQuery.data ?? [],
    transactions,
    getMonthRef(),
  );

  const alerts = progress.filter(
    (item) => item.isOver || item.state === "near" || item.state === "reached",
  );

  return (
    <div className="min-h-screen bg-paper">
      <div className="flex w-full flex-col gap-8 px-5 pt-10 sm:px-8 lg:px-10">
        <DashboardHeader alerts={alerts} />
        <Stats transactions={transactions} />
      </div>

      <div className="grid grid-cols-1 gap-6 py-8 sm:px-3 lg:px-5 2xl:grid-cols-12">
        <section className="px-5 h-full w-full flex flex-col gap-4 2xl:col-span-9">
          <SpendingOverview transactions={transactions} />
          <RecentTransactions transactions={transactions} />
        </section>
        <section className="2xl:col-span-3 px-5">
          <SmartInsight message={buildInsight(transactions, progress)} />
          <SpendingBreakdown transactions={transactions} />
          <BudgetOverview
            progress={progress}
            isLoading={budgetsQuery.isLoading}
            isError={budgetsQuery.isError}
          />
        </section>
      </div>
    </div>
  );
}
