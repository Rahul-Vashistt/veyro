

import type { Budget } from "../types/Budget";
import type { Transaction } from "../types/Transaction";

const pad = (value: number) => String(value).padStart(2, "0");

export function toDateInputValue(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseTransactionDate(
  value: string | null | undefined,
): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);

    const date = new Date(year, month, day);

    const isReal =
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day;

    return isReal ? date : null;
  }

  const fallback = new Date(value);

  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export interface MonthRef {
  year: number;

  month: number;
}

export const getMonthRef = (date: Date = new Date()): MonthRef => ({
  year: date.getFullYear(),
  month: date.getMonth(),
});

export const shiftMonth = (ref: MonthRef, delta: number): MonthRef => {
  const date = new Date(ref.year, ref.month + delta, 1);

  return { year: date.getFullYear(), month: date.getMonth() };
};

export const isSameMonthRef = (a: MonthRef, b: MonthRef) =>
  a.year === b.year && a.month === b.month;

export const formatMonthRef = (ref: MonthRef) =>
  new Date(ref.year, ref.month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const toAmount = (transaction: Transaction) => {
  const amount = Number(transaction.amount);

  return Number.isFinite(amount) ? amount : 0;
};

export function filterByMonth(
  transactions: Transaction[],
  ref: MonthRef,
  throughDay?: number,
): Transaction[] {
  return transactions.filter((transaction) => {
    const date = parseTransactionDate(transaction.transactionDate);

    if (!date) return false;

    if (date.getFullYear() !== ref.year || date.getMonth() !== ref.month) {
      return false;
    }

    return throughDay === undefined || date.getDate() <= throughDay;
  });
}

export interface Summary {
  income: number;
  expense: number;
  net: number;
}

export function summarize(transactions: Transaction[]): Summary {
  let income = 0;
  let expense = 0;

  for (const transaction of transactions) {
    if (transaction.transactionType === "Income") {
      income += toAmount(transaction);
    } else if (transaction.transactionType === "Expense") {
      expense += toAmount(transaction);
    }
  }

  return { income, expense, net: income - expense };
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;

  return Math.round(((current - previous) / previous) * 100);
}

export interface CategoryTotal {
  category: string;
  amount: number;
}

export function expensesByCategory(transactions: Transaction[]): CategoryTotal[] {
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.transactionType !== "Expense") continue;

    totals.set(
      transaction.category,
      (totals.get(transaction.category) ?? 0) + toAmount(transaction),
    );
  }

  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function incomeByCategory(transactions: Transaction[]): CategoryTotal[] {
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.transactionType !== "Income") continue;

    totals.set(
      transaction.category,
      (totals.get(transaction.category) ?? 0) + toAmount(transaction),
    );
  }

  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const aTime = parseTransactionDate(a.transactionDate)?.getTime() ?? -Infinity;
    const bTime = parseTransactionDate(b.transactionDate)?.getTime() ?? -Infinity;

    if (aTime !== bTime) return bTime - aTime;

    return String(b._id).localeCompare(String(a._id));
  });
}

export type TrendPeriod = "Week" | "Month" | "Year";

export interface TrendPoint {
  label: string;
  income: number;
  expenses: number;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAY_MS = 24 * 60 * 60 * 1000;

const utcDay = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

function addToPoint(point: TrendPoint | undefined, transaction: Transaction) {
  if (!point) return;

  if (transaction.transactionType === "Income") {
    point.income += toAmount(transaction);
  } else if (transaction.transactionType === "Expense") {
    point.expenses += toAmount(transaction);
  }
}

export function buildTrend(
  transactions: Transaction[],
  period: TrendPeriod,
  now: Date = new Date(),
): TrendPoint[] {
  let points: TrendPoint[];
  let indexFor: (date: Date) => number;

  if (period === "Week") {
    points = WEEKDAYS.map((label) => ({ label, income: 0, expenses: 0 }));

    const mondayOffset = (now.getDay() + 6) % 7;
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - mondayOffset,
    );

    indexFor = (date) => Math.round((utcDay(date) - utcDay(monday)) / DAY_MS);
  } else if (period === "Month") {
    const daysInMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();

    points = Array.from({ length: Math.ceil(daysInMonth / 7) }, (_, index) => ({
      label: `Week ${index + 1}`,
      income: 0,
      expenses: 0,
    }));

    indexFor = (date) =>
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
        ? Math.floor((date.getDate() - 1) / 7)
        : -1;
  } else {
    points = MONTHS.map((label) => ({ label, income: 0, expenses: 0 }));

    indexFor = (date) =>
      date.getFullYear() === now.getFullYear() ? date.getMonth() : -1;
  }

  for (const transaction of transactions) {
    const date = parseTransactionDate(transaction.transactionDate);

    if (!date) continue;

    const index = indexFor(date);

    if (index >= 0 && index < points.length) {
      addToPoint(points[index], transaction);
    }
  }

  return points;
}

export function buildRangeTrend(
  transactions: Transaction[],
  start: Date,
  end: Date,
): TrendPoint[] {
  const spanDays = Math.round((utcDay(end) - utcDay(start)) / DAY_MS) + 1;

  if (spanDays <= 0) return [];

  const byDay = spanDays <= 45;

  const points = new Map<string, TrendPoint>();

  if (byDay) {
    for (let i = 0; i < spanDays; i += 1) {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + i,
      );

      points.set(toDateInputValue(date), {
        label: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        income: 0,
        expenses: 0,
      });
    }
  } else {
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);

    while (cursor <= end) {
      points.set(`${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}`, {
        label: `${MONTHS[cursor.getMonth()]} ${String(cursor.getFullYear()).slice(2)}`,
        income: 0,
        expenses: 0,
      });

      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  for (const transaction of transactions) {
    const date = parseTransactionDate(transaction.transactionDate);

    if (!date) continue;

    const key = byDay
      ? toDateInputValue(date)
      : `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

    addToPoint(points.get(key), transaction);
  }

  return [...points.values()];
}

export type BudgetState =
  | "on-track"
  | "moderate"
  | "approaching"
  | "near"
  | "reached"
  | "over";

export interface BudgetProgress {
  budget: Budget;
  spent: number;
  remaining: number;

  percentage: number;
  state: BudgetState;
  isOver: boolean;
}

export function getBudgetState(spent: number, limit: number): BudgetState {
  const ratio = limit > 0 ? (spent / limit) * 100 : 0;

  if (spent > limit) return "over";
  if (ratio === 100) return "reached";
  if (ratio >= 90) return "near";
  if (ratio >= 60) return "approaching";
  if (ratio >= 40) return "moderate";

  return "on-track";
}

export function computeBudgetProgress(
  budgets: Budget[],
  transactions: Transaction[],
  ref: MonthRef,
): BudgetProgress[] {
  const spentByCategory = new Map(
    expensesByCategory(filterByMonth(transactions, ref)).map((item) => [
      item.category,
      item.amount,
    ]),
  );

  return budgets.map((budget) => {
    const spent = spentByCategory.get(budget.category) ?? 0;

    return {
      budget,
      spent,
      remaining: budget.limit - spent,
      percentage:
        budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0,
      state: getBudgetState(spent, budget.limit),
      isOver: spent > budget.limit,
    };
  });
}
