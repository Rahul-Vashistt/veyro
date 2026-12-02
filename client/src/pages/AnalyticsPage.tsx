import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useTransactions } from "../hooks/transactions/useGetTransactions";
import type { Transaction } from "../types/Transaction";
import { getCategoryMeta } from "../utils/categoryMeta";
import {
  buildRangeTrend,
  expensesByCategory,
  incomeByCategory,
  parseTransactionDate,
  shiftMonth,
  getMonthRef,
  summarize,
  toDateInputValue,
  type CategoryTotal,
} from "../utils/finance";
import {
  formatCompactCurrency,
  formatCurrency,
} from "../utils/formatText";

type Preset =
  | "This Month"
  | "Last Month"
  | "Last 3 Months"
  | "This Year"
  | "All Time"
  | "Custom";

const PRESETS: Preset[] = [
  "This Month",
  "Last Month",
  "Last 3 Months",
  "This Year",
  "All Time",
  "Custom",
];

interface DateRange {
  start: Date | null;
  end: Date | null;

  problem?: string;
}

function resolveRange(
  preset: Preset,
  customStart: string,
  customEnd: string,
  transactions: Transaction[],
  now: Date,
): DateRange {
  const thisMonth = getMonthRef(now);

  if (preset === "This Month") {
    return {
      start: new Date(thisMonth.year, thisMonth.month, 1),
      end: new Date(thisMonth.year, thisMonth.month + 1, 0),
    };
  }

  if (preset === "Last Month") {
    const last = shiftMonth(thisMonth, -1);

    return {
      start: new Date(last.year, last.month, 1),
      end: new Date(last.year, last.month + 1, 0),
    };
  }

  if (preset === "Last 3 Months") {
    const first = shiftMonth(thisMonth, -2);

    return {
      start: new Date(first.year, first.month, 1),
      end: new Date(thisMonth.year, thisMonth.month + 1, 0),
    };
  }

  if (preset === "This Year") {
    return {
      start: new Date(now.getFullYear(), 0, 1),
      end: new Date(now.getFullYear(), 11, 31),
    };
  }

  if (preset === "All Time") {
    const times = transactions
      .map((t) => parseTransactionDate(t.transactionDate)?.getTime())
      .filter((time): time is number => time !== undefined);

    if (times.length === 0) return { start: null, end: null };

    return {
      start: new Date(Math.min(...times)),
      end: new Date(Math.max(...times)),
    };
  }

  const start = parseTransactionDate(customStart);
  const end = parseTransactionDate(customEnd);

  if (!start || !end) {
    return {
      start: null,
      end: null,
      problem: "Choose both a start and an end date.",
    };
  }

  if (start > end) {
    return {
      start: null,
      end: null,
      problem: "The start date must be on or before the end date.",
    };
  }

  return { start, end };
}

function filterToRange(transactions: Transaction[], range: DateRange) {
  const { start, end } = range;

  if (!start || !end) return [];

  return transactions.filter((transaction) => {
    const date = parseTransactionDate(transaction.transactionDate);

    return date !== null && date >= start && date <= end;
  });
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function TrendTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3 dark:bg-slate-900">
      <p className="mb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </p>

      {payload.map((item) => (
        <div
          key={item.name}
          className="flex items-center justify-between gap-8 text-sm"
        >
          <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </span>

          <span className="font-semibold text-ink">
            {formatCurrency(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: { category: string; amount: number; color: string };
  }>;
}

function PieTooltip({ active, payload }: PieTooltipProps) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3 dark:bg-slate-900">
      <span className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        {item.category}
      </span>

      <p className="mt-1 text-lg font-semibold text-ink">
        {formatCurrency(item.amount)}
      </p>
    </div>
  );
}

function RankedList({
  items,
  total,
  emptyText,
}: {
  items: CategoryTotal[];
  total: number;
  emptyText: string;
}) {
  if (items.length === 0) {
    return (
      <p className="py-6 text-sm text-zinc-500 dark:text-zinc-400">
        {emptyText}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => {
        const meta = getCategoryMeta(item.category);
        const share = total > 0 ? (item.amount / total) * 100 : 0;

        return (
          <li key={item.category}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-medium text-ink">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="truncate">{item.category}</span>
              </span>

              <span className="shrink-0 text-zinc-600 dark:text-zinc-400">
                {formatCurrency(item.amount)} · {Math.round(share)}%
              </span>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-700">
              <div
                className="h-full rounded-full"
                style={{ width: `${share}%`, backgroundColor: meta.color }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const cardClass =
  "rounded-xl border border-line bg-white p-6 dark:bg-slate-900 sm:p-8";

const dateInputClass =
  "h-10 rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none focus:border-ink dark:bg-slate-800 dark:text-zinc-100";

export default function AnalyticsPage() {
  const [preset, setPreset] = useState<Preset>("This Month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState(toDateInputValue());

  const { data: transactions = [], isLoading, isError, error, refetch } =
    useTransactions();

  const range = resolveRange(
    preset,
    customStart,
    customEnd,
    transactions,
    new Date(),
  );

  const inRange = filterToRange(transactions, range);

  const totals = summarize(inRange);

  const savingsRate =
    totals.income > 0 ? Math.round((totals.net / totals.income) * 100) : null;

  const expenseCategories = expensesByCategory(inRange);
  const incomeCategories = incomeByCategory(inRange);

  const pieData = expenseCategories.map((item) => ({
    ...item,
    color: getCategoryMeta(item.category).color,
  }));

  const trend =
    range.start && range.end
      ? buildRangeTrend(inRange, range.start, range.end)
      : [];

  const largestExpenses = inRange
    .filter((t) => t.transactionType === "Expense")
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 5);

  const hasData = inRange.length > 0;

  return (
    <div className="min-h-screen bg-paper">
      <div className="flex flex-col gap-6 px-5 py-10">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink  sm:text-4xl">
              Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400  sm:text-base">
              Where your money comes from and where it goes.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex w-full overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-slate-800">
              {PRESETS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPreset(item)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:text-sm ${
                    preset === item
                      ? "bg-white text-ink dark:bg-slate-700 dark:text-white"
                      : "text-zinc-500 hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {preset === "Custom" && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                  From
                  <input
                    type="date"
                    value={customStart}
                    max={customEnd || undefined}
                    onChange={(event) => setCustomStart(event.target.value)}
                    className={dateInputClass}
                  />
                </label>

                <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                  To
                  <input
                    type="date"
                    value={customEnd}
                    min={customStart || undefined}
                    onChange={(event) => setCustomEnd(event.target.value)}
                    className={dateInputClass}
                  />
                </label>
              </div>
            )}
          </div>
        </header>

        {isLoading && (
          <div className="flex flex-col gap-4">
            <div className="h-28 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-800" />
            <div className="h-80 animate-pulse rounded-xl bg-zinc-200 dark:bg-slate-800" />
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/30">
            <p className="text-sm text-red-700 dark:text-red-400">
              {error?.message ?? "Something went wrong"}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && range.problem && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            {range.problem}
          </p>
        )}

        {!isLoading && !isError && !range.problem && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Income", value: formatCurrency(totals.income), tone: "" },
                { label: "Expenses", value: formatCurrency(totals.expense), tone: "" },
                {
                  label: "Net savings",
                  value: formatCurrency(totals.net),
                  tone:
                    totals.net < 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-emerald-700 dark:text-emerald-400",
                },
                {
                  label: "Savings rate",
                  value: savingsRate === null ? "—" : `${savingsRate}%`,
                  tone: "",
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

            {!hasData && (
              <div className={`${cardClass} text-center`}>
                <h2 className="text-lg font-semibold text-ink">
                  No transactions in this range
                </h2>

                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  Pick a different range, or add transactions to see analytics.
                </p>
              </div>
            )}

            {hasData && (
              <>
                <section className={cardClass}>
                  <h2 className="text-xl font-semibold tracking-tight text-ink">
                    Income vs Expenses
                  </h2>

                  <div className="mt-6 h-64 w-full lg:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={trend}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="anIncome" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3d7348" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="#3d7348" stopOpacity={0} />
                          </linearGradient>

                          <linearGradient id="anExpense" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#a33d2e" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="#a33d2e" stopOpacity={0} />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          vertical={false}
                          strokeDasharray="4 4"
                          className="stroke-zinc-200 dark:stroke-slate-700"
                        />

                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11 }}
                          className="fill-zinc-500 dark:fill-zinc-400"
                          dy={10}
                          minTickGap={24}
                        />

                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          width={60}
                          tick={{ fontSize: 11 }}
                          className="fill-zinc-500 dark:fill-zinc-400"
                          tickFormatter={(value: number) =>
                            formatCompactCurrency(value)
                          }
                        />

                        <Tooltip
                          content={<TrendTooltip />}
                          cursor={{ stroke: "#94a3b8", strokeDasharray: "4 4" }}
                        />

                        <Area
                          type="monotone"
                          dataKey="income"
                          name="Income"
                          stroke="#3d7348"
                          strokeWidth={3}
                          fill="url(#anIncome)"
                          dot={false}
                        />

                        <Area
                          type="monotone"
                          dataKey="expenses"
                          name="Expenses"
                          stroke="#a33d2e"
                          strokeWidth={3}
                          fill="url(#anExpense)"
                          dot={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-5 flex items-center justify-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                      Income
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                      Expenses
                    </span>
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <section className={cardClass}>
                    <h2 className="text-xl font-semibold tracking-tight text-ink">
                      Spending by category
                    </h2>

                    {pieData.length > 0 && (
                      <div className="mt-6 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              cx="50%"
                              cy="50%"
                              outerRadius="85%"
                              innerRadius="62%"
                              paddingAngle={3}
                              cornerRadius={6}
                              data={pieData}
                              dataKey="amount"
                              nameKey="category"
                              shape={(props) => (
                                <Sector {...props} fill={props.payload.color} />
                              )}
                            />

                            <text
                              x="50%"
                              y="47%"
                              textAnchor="middle"
                              dominantBaseline="central"
                              className="fill-zinc-950 text-xl font-semibold dark:fill-zinc-50"
                            >
                              {formatCurrency(totals.expense)}
                            </text>

                            <text
                              x="50%"
                              y="58%"
                              textAnchor="middle"
                              dominantBaseline="middle"
                              className="fill-zinc-500 text-xs font-medium dark:fill-zinc-400"
                            >
                              Total Spent
                            </text>

                            <Tooltip content={<PieTooltip />} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <div className="mt-6">
                      <RankedList
                        items={expenseCategories}
                        total={totals.expense}
                        emptyText="No expenses in this range."
                      />
                    </div>
                  </section>

                  <div className="flex flex-col gap-6">
                    <section className={cardClass}>
                      <h2 className="text-xl font-semibold tracking-tight text-ink">
                        Income sources
                      </h2>

                      <div className="mt-6">
                        <RankedList
                          items={incomeCategories}
                          total={totals.income}
                          emptyText="No income in this range."
                        />
                      </div>
                    </section>

                    <section className={cardClass}>
                      <h2 className="text-xl font-semibold tracking-tight text-ink">
                        Largest expenses
                      </h2>

                      {largestExpenses.length === 0 ? (
                        <p className="py-6 text-sm text-zinc-500 dark:text-zinc-400">
                          No expenses in this range.
                        </p>
                      ) : (
                        <ul className="mt-4 flex flex-col divide-y divide-zinc-100 dark:divide-slate-800">
                          {largestExpenses.map((transaction) => (
                            <li
                              key={transaction._id}
                              className="flex items-center justify-between gap-3 py-3"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-ink">
                                  {transaction.description}
                                </p>

                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                  {transaction.category} · {transaction.transactionDate}
                                </p>
                              </div>

                              <span className="shrink-0 text-sm font-semibold text-ink">
                                {formatCurrency(Number(transaction.amount))}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
