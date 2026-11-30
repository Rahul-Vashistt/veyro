import type { Transaction } from "../types/Transaction";
import {
  expensesByCategory,
  filterByMonth,
  getMonthRef,
  percentChange,
  shiftMonth,
  summarize,
  type BudgetProgress,
} from "./finance";
import { formatCurrency } from "./formatText";

export function buildInsight(
  transactions: Transaction[],
  progress: BudgetProgress[],
  now: Date = new Date(),
): string {
  const thisRef = getMonthRef(now);
  const thisMonth = filterByMonth(transactions, thisRef);

  if (transactions.length === 0) {
    return "Add your first transactions and Veyro will start spotting patterns in your spending.";
  }

  const overBudget = progress.find((item) => item.isOver);

  if (overBudget) {
    return `You're ${formatCurrency(Math.abs(overBudget.remaining))} over your ${overBudget.budget.category} budget this month.`;
  }

  const spending = summarize(thisMonth).expense;

  if (spending === 0) {
    return "No expenses recorded this month yet. Log your spending to see how you're doing.";
  }

  const current = expensesByCategory(thisMonth);

  const previous = new Map(
    expensesByCategory(
      filterByMonth(transactions, shiftMonth(thisRef, -1), now.getDate()),
    ).map((item) => [item.category, item.amount]),
  );

  let best: { category: string; change: number } | null = null;

  for (const item of current) {
    const before = previous.get(item.category) ?? 0;

    if (before <= 0) continue;

    const change = percentChange(item.amount, before);

    if (change === null || Math.abs(change) < 10) continue;

    if (!best || Math.abs(change) > Math.abs(best.change)) {
      best = { category: item.category, change };
    }
  }

  if (best) {
    return best.change < 0
      ? `You're spending ${Math.abs(best.change)}% less on ${best.category} than at this point last month. Keep it up!`
      : `You're spending ${best.change}% more on ${best.category} than at this point last month.`;
  }

  const top = current[0];

  if (top) {
    const share = Math.round((top.amount / spending) * 100);

    return `${top.category} is your biggest expense this month at ${formatCurrency(top.amount)} (${share}% of spending).`;
  }

  return "Keep tracking your spending to see more insights.";
}
