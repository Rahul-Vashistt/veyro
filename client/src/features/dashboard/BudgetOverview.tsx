import { formatCurrency } from "../../utils/formatText";
import { Link } from "react-router-dom";
import { getCategoryMeta } from "../../utils/categoryMeta";
import { BUDGET_STATE_STYLES } from "../../utils/budgetStatus";
import type { BudgetProgress } from "../../utils/finance";

const SHOWN = 3;

interface BudgetOverviewProps {
  progress: BudgetProgress[];
  isLoading?: boolean;
  isError?: boolean;
}

export default function BudgetOverview({
  progress,
  isLoading = false,
  isError = false,
}: BudgetOverviewProps) {

  const shown = [...progress]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, SHOWN);

  return (
    <section className="rounded-xl border border-line bg-white px-5 py-4 dark:bg-slate-900">
      <div className="flex items-center justify-between mb-3">
        <h2 className="py-3 text-lg font-semibold tracking-wide text-ink">
          Budget Overview
        </h2>

        <Link
          to={"/budgets"}
          className="py-3 font-medium cursor-pointer text-sm tracking-wide text-slate-600 transition-colors hover:text-ink dark:text-slate-600 dark:hover:text-ink"
        >
          View all
        </Link>
      </div>

      {isLoading && (
        <p className="pb-3 text-sm text-zinc-500 dark:text-zinc-400">
          Loading budgets...
        </p>
      )}

      {isError && (
        <p className="pb-3 text-sm text-red-600 dark:text-red-400">
          Couldn't load your budgets.
        </p>
      )}

      {!isLoading && !isError && shown.length === 0 && (
        <p className="pb-3 text-sm text-zinc-500 dark:text-zinc-400">
          No budgets yet.{" "}
          <Link
            to="/budgets"
            className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Create one
          </Link>{" "}
          to track your monthly spending limits.
        </p>
      )}

      <div className="flex flex-col gap-6">
        {shown.map((item) => {
          const Icon = getCategoryMeta(item.budget.category).icon;
          const status = BUDGET_STATE_STYLES[item.state];

          return (
            <div key={item.budget._id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon
                    size={18}
                    strokeWidth={2}
                    className="text-zinc-500 dark:text-zinc-400"
                  />

                  <span className="font-medium text-ink">
                    {item.budget.category}
                  </span>
                </div>

                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  {formatCurrency(item.spent)} /{" "}
                  {formatCurrency(item.budget.limit)}
                </span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${status.barColor}`}
                  style={{
                    width: `${Math.min(item.percentage, 100)}%`,
                  }}
                />
              </div>

              <div
                className={`mt-1 flex items-center justify-between text-xs font-medium ${status.color}`}
              >
                <span>{status.label}</span>
                <span>{item.percentage}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
