import { useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmDialog from "../components/ConfirmDialog";
import BudgetForm from "../features/budgets/BudgetForm";
import { useBudgets, useDeleteBudget } from "../hooks/budgets/useBudgets";
import { useTransactions } from "../hooks/transactions/useGetTransactions";
import { categories, type ExpenseCategory } from "../types/Transaction";
import type { Budget } from "../types/Budget";
import { BUDGET_STATE_STYLES } from "../utils/budgetStatus";
import { getCategoryMeta } from "../utils/categoryMeta";
import {
  computeBudgetProgress,
  expensesByCategory,
  filterByMonth,
  formatMonthRef,
  getMonthRef,
  isSameMonthRef,
  shiftMonth,
  type MonthRef,
} from "../utils/finance";
import { formatCurrency } from "../utils/formatText";

interface FormState {
  budget: Budget | null;
  initialCategory?: ExpenseCategory;
}

export default function BudgetsPage() {
  const [month, setMonth] = useState<MonthRef>(getMonthRef());
  const [formState, setFormState] = useState<FormState | null>(null);
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);

  const budgetsQuery = useBudgets();
  const transactionsQuery = useTransactions();
  const { mutate: deleteBudget, isPending: isDeleting } = useDeleteBudget();

  const isLoading = budgetsQuery.isLoading || transactionsQuery.isLoading;
  const error = budgetsQuery.error ?? transactionsQuery.error;

  const budgets = budgetsQuery.data ?? [];
  const transactions = transactionsQuery.data ?? [];

  const progress = computeBudgetProgress(budgets, transactions, month);

  const totalLimit = progress.reduce((sum, item) => sum + item.budget.limit, 0);
  const totalSpent = progress.reduce((sum, item) => sum + item.spent, 0);
  const totalRemaining = totalLimit - totalSpent;

  const budgetedCategories = new Set<string>(
    budgets.map((budget) => budget.category),
  );

  const unbudgeted = expensesByCategory(
    filterByMonth(transactions, month),
  ).filter((item) => !budgetedCategories.has(item.category));

  const takenForForm = new Set(budgetedCategories);

  if (formState?.budget) takenForForm.delete(formState.budget.category);

  const allCategoriesBudgeted = budgetedCategories.size >= categories.Expense.length;

  const handleConfirmDelete = () => {
    if (!budgetToDelete) return;

    deleteBudget(budgetToDelete._id, {
      onSuccess: () => {
        toast.success("Budget deleted");
        setBudgetToDelete(null);
      },
      onError: (err) => {
        toast.error(err.message);
        setBudgetToDelete(null);
      },
    });
  };

  const isCurrentMonth = isSameMonthRef(month, getMonthRef());

  return (
    <div className="min-h-screen bg-paper">
      <div className="flex flex-col gap-6 px-5 py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink  sm:text-4xl">
              Budgets
            </h1>

            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400  sm:text-base">
              Monthly spending limits. Showing spending for {formatMonthRef(month)}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, -1))}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="min-w-36 text-center text-sm font-semibold text-ink">
                {formatMonthRef(month)}
              </span>

              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, 1))}
                aria-label="Next month"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-slate-800"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => setMonth(getMonthRef())}
                className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-white dark:bg-slate-900 dark:text-zinc-200"
              >
                This month
              </button>
            )}

            <button
              type="button"
              onClick={() => setFormState({ budget: null })}
              disabled={allCategoriesBudgeted}
              title={
                allCategoriesBudgeted
                  ? "Every category already has a budget"
                  : undefined
              }
              className="flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              New Budget
            </button>
          </div>
        </header>

        {isLoading && (
          <div className="flex flex-col gap-4">
            <div className="h-28 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800" />
            <div className="h-40 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800" />
            <div className="h-40 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800" />
          </div>
        )}

        {!isLoading && error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">
            {error.message ?? "Something went wrong"}
          </p>
        )}

        {!isLoading && !error && (
          <>
            {progress.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "Total budgeted", value: formatCurrency(totalLimit), tone: "" },
                  { label: "Spent", value: formatCurrency(totalSpent), tone: "" },
                  {
                    label: totalRemaining < 0 ? "Over by" : "Remaining",
                    value: formatCurrency(Math.abs(totalRemaining)),
                    tone:
                      totalRemaining < 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-700 dark:text-emerald-400",
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-line bg-white p-5 dark:bg-slate-900"
                  >
                    <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      {card.label}
                    </p>

                    <p
                      className={`mt-2 text-2xl font-semibold tracking-tight text-ink ${card.tone}`}
                    >
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {progress.length === 0 && (
              <div className="flex flex-col items-center rounded-xl border border-line bg-white px-6 py-16 text-center dark:bg-slate-900">
                <h2 className="text-lg font-semibold text-ink">
                  No budgets yet
                </h2>

                <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                  Create a monthly limit for a spending category and Veyro
                  will track your progress against your real transactions.
                </p>

                <button
                  type="button"
                  onClick={() => setFormState({ budget: null })}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:opacity-85"
                >
                  <Plus size={18} />
                  Create your first budget
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {progress.map((item) => {
                const meta = getCategoryMeta(item.budget.category);
                const Icon = meta.icon;
                const status = BUDGET_STATE_STYLES[item.state];

                return (
                  <article
                    key={item.budget._id}
                    className="rounded-xl border border-line bg-white p-6 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${meta.iconBg}`}
                        >
                          <Icon size={20} className={meta.iconColor} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-ink">
                            {item.budget.category}
                          </h3>

                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Limit {formatCurrency(item.budget.limit)} / month
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setFormState({ budget: item.budget })}
                          aria-label={`Edit ${item.budget.category} budget`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-slate-800"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setBudgetToDelete(item.budget)}
                          aria-label={`Delete ${item.budget.category} budget`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 flex items-end justify-between">
                      <span className="text-2xl font-semibold tracking-tight text-ink">
                        {formatCurrency(item.spent)}
                      </span>

                      <span
                        className={`text-sm font-medium ${
                          item.isOver
                            ? "text-red-600 dark:text-red-400"
                            : "text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        {item.isOver
                          ? `${formatCurrency(Math.abs(item.remaining))} over`
                          : `${formatCurrency(item.remaining)} left`}
                      </span>
                    </div>

                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${status.barColor}`}
                        style={{ width: `${Math.min(item.percentage, 100)}%` }}
                      />
                    </div>

                    <div
                      className={`mt-2 flex items-center justify-between text-xs font-medium ${status.color}`}
                    >
                      <span>{status.label}</span>
                      <span>{item.percentage}%</span>
                    </div>
                  </article>
                );
              })}
            </div>

            {unbudgeted.length > 0 && (
              <section className="rounded-xl border border-line bg-white p-6 dark:bg-slate-900">
                <h2 className="text-lg font-semibold text-ink">
                  Spending without a budget
                </h2>

                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Categories with expenses in {formatMonthRef(month)} that don't
                  have a limit yet.
                </p>

                <ul className="mt-4 flex flex-col divide-y divide-zinc-100 dark:divide-slate-800">
                  {unbudgeted.map((item) => (
                    <li
                      key={item.category}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {item.category}
                        </p>

                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {formatCurrency(item.amount)} spent
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormState({
                            budget: null,
                            initialCategory: item.category as ExpenseCategory,
                          })
                        }
                        className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                      >
                        Set budget
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>

      {formState && (
        <BudgetForm
          key={formState.budget?._id ?? formState.initialCategory ?? "new"}
          budget={formState.budget}
          initialCategory={formState.initialCategory}
          takenCategories={takenForForm}
          onClose={() => setFormState(null)}
        />
      )}

      <ConfirmDialog
        isOpen={budgetToDelete !== null}
        title="Delete budget?"
        description={`This removes the ${budgetToDelete?.category ?? ""} budget. Your transactions are not affected.`}
        isPending={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBudgetToDelete(null)}
      />
    </div>
  );
}
