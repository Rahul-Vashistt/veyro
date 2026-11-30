import { ArrowRight } from "lucide-react";

import { Link } from "react-router-dom";

import type { Transaction } from "../../types/Transaction";
import { getCategoryMeta } from "../../utils/categoryMeta";
import { formatCurrency } from "../../utils/formatText";
import { parseTransactionDate, sortByDateDesc } from "../../utils/finance";

const RECENT_COUNT = 5;

const formatDate = (value: string) => {
  const date = parseTransactionDate(value);

  if (!date) return "Unknown date";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export default function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  const recent = sortByDateDesc(transactions).slice(0, RECENT_COUNT);

  return (
    <section className="rounded-xl border border-line bg-white p-6 mb-10 dark:bg-slate-900 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-sm sm:text-xl font-semibold tracking-tight text-ink">
          Recent Transactions
        </h2>

        <Link
          to={"/transactions"}
          type="button"
          className="group flex items-center justify-between gap-1 text-xs sm:text-sm font-medium text-slate-600 transition-colors hover:text-ink dark:text-slate-600 dark:hover:text-ink cursor-pointer"
        >
          View all
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform duration-200 sm:translate-y-px" />
        </Link>
      </div>

      {recent.length === 0 && (
        <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No transactions yet. Use the + button to add your first one.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {recent.map((transaction) => {
          const meta = getCategoryMeta(transaction.category);
          const Icon = meta.icon;
          const isIncome = transaction.transactionType === "Income";

          return (
            <div
              key={transaction._id}
              className="group flex items-center justify-between rounded-2xl p-4 transition-colors duration-200 hover:bg-zinc-50 dark:hover:bg-slate-800/60"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all group-hover: ${meta.iconBg}`}
                >
                  <Icon size={20} className={meta.iconColor} />
                </div>

                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium text-ink">
                    {transaction.description}
                  </span>

                  <span className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                    {transaction.category} • {formatDate(transaction.transactionDate)}
                  </span>
                </div>
              </div>

              <span
                className={`ml-4 shrink-0 text-sm font-semibold tracking-tight ${
                  isIncome
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-ink"
                }`}
              >
                {isIncome ? "+" : "-"}
                {formatCurrency(Number(transaction.amount))}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
