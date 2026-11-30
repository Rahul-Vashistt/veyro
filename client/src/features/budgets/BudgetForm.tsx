import { useState } from "react";
import { ListSortDescending, X } from "lucide-react";
import { toast } from "sonner";

import { categories, type ExpenseCategory } from "../../types/Transaction";
import type { Budget } from "../../types/Budget";
import {
  useCreateBudget,
  useUpdateBudget,
} from "../../hooks/budgets/useBudgets";
import { getCurrencySymbol } from "../../utils/formatText";

interface BudgetFormProps {

  budget: Budget | null;

  initialCategory?: ExpenseCategory | undefined;

  takenCategories: ReadonlySet<string>;
  onClose: () => void;
}

export default function BudgetForm({
  budget,
  initialCategory,
  takenCategories,
  onClose,
}: BudgetFormProps) {
  const isEditing = budget !== null;

  const { mutate: create, isPending: isCreating } = useCreateBudget();
  const { mutate: update, isPending: isUpdating } = useUpdateBudget();

  const isPending = isCreating || isUpdating;

  const available = categories.Expense.filter(
    (category) => !takenCategories.has(category),
  );

  const [category, setCategory] = useState<ExpenseCategory>(
    budget?.category ?? initialCategory ?? available[0] ?? categories.Expense[0],
  );
  const [limit, setLimit] = useState(budget ? String(budget.limit) : "");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedLimit = Number(limit);

    if (!limit || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      toast.error("Budget limit must be greater than 0");
      return;
    }

    const data = { category, limit: parsedLimit };

    if (budget) {
      update(
        { id: budget._id, data },
        {
          onSuccess: () => {
            toast.success("Budget updated");
            onClose();
          },
          onError: (error) => toast.error(error.message),
        },
      );

      return;
    }

    create(data, {
      onSuccess: () => {
        toast.success("Budget created");
        onClose();
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <section className="fixed inset-0 z-60 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close budget form"
        className="absolute inset-0 cursor-default bg-black/50"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex w-full flex-col rounded-t-xl bg-white dark:bg-slate-900 sm:max-w-md sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-4 dark:border-slate-600 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {isEditing ? "Edit Budget" : "New Budget"}
            </h2>

            <p className="text-xs text-zinc-500 dark:text-zinc-300 sm:text-sm">
              Set a monthly spending limit for a category
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close budget form"
            className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-all hover:bg-zinc-100 hover:text-ink dark:hover:bg-slate-600 dark:hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex flex-col gap-4 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="budgetCategory"
              className="text-sm font-semibold text-ink"
            >
              Category
            </label>

            <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
              <ListSortDescending
                size={22}
                className="pointer-events-none absolute left-3 text-zinc-500 dark:text-zinc-300"
              />

              <select
                id="budgetCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full min-w-0 appearance-none bg-transparent pl-9 pr-1 text-sm text-ink outline-none dark:text-zinc-200"
              >
                {categories.Expense.map((item) => {
                  const taken = takenCategories.has(item);

                  return (
                    <option
                      key={item}
                      value={item}
                      disabled={taken}
                      className="text-ink"
                    >
                      {item}
                      {taken ? " (already has a budget)" : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="budgetLimit"
              className="text-sm font-semibold text-ink"
            >
              Monthly limit
            </label>

            <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 flex w-[22px] justify-center text-lg font-semibold leading-none text-zinc-500 dark:text-zinc-300"
              >
                {getCurrencySymbol()}
              </span>

              <input
                type="number"
                id="budgetLimit"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
                className="w-full min-w-0 bg-transparent pl-9 text-sm text-ink outline-none placeholder:text-zinc-500 dark:text-zinc-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-1 w-full rounded-2xl bg-ink py-3.5 text-sm font-semibold text-paper transition-all duration-200 hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-ink dark:hover:bg-ink"
          >
            {isPending
              ? "Saving Budget..."
              : isEditing
                ? "Save Changes"
                : "Create Budget"}
          </button>
        </div>
      </form>
    </section>
  );
}
