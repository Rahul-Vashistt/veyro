import {
  ArrowDown,
  ArrowUp,
  TrendingDown,
  TrendingUp,
  Wallet,
  PiggyBank,
  HandCoins,
  Minus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Transaction } from "../../types/Transaction";
import { formatCurrency } from "../../utils/formatText";
import {
  filterByMonth,
  getMonthRef,
  percentChange,
  shiftMonth,
  summarize,
} from "../../utils/finance";

interface Stat {
  label: string;
  amount: string;
  icon: LucideIcon;
  trendIcon?: LucideIcon;
  trend?: string;
  trendColor?: string;
}

const GOOD = "text-emerald-700 dark:text-emerald-400";
const BAD = "text-red-700 dark:text-red-400";
const NEUTRAL = "text-slate-500";

function trendFor(
  change: number | null,
  upIsGood: boolean,
  emptyText: string,
): Pick<Stat, "trendIcon" | "trend" | "trendColor"> {
  if (change === null) {
    return { trendIcon: Minus, trend: emptyText, trendColor: NEUTRAL };
  }

  if (change === 0) {
    return {
      trendIcon: Minus,
      trend: "Same as last month",
      trendColor: NEUTRAL,
    };
  }

  const isUp = change > 0;

  return {
    trendIcon: isUp ? TrendingUp : TrendingDown,
    trend: `${isUp ? "+" : ""}${change}% vs last month`,
    trendColor: isUp === upIsGood ? GOOD : BAD,
  };
}

interface StatsProps {
  transactions: Transaction[];
}

export function Stats({ transactions }: StatsProps) {
  const now = new Date();
  const thisRef = getMonthRef(now);

  const allTime = summarize(transactions);
  const thisMonth = summarize(filterByMonth(transactions, thisRef));

  const lastMonth = summarize(
    filterByMonth(transactions, shiftMonth(thisRef, -1), now.getDate()),
  );

  const savingsRate =
    thisMonth.income > 0
      ? Math.round((thisMonth.net / thisMonth.income) * 100)
      : null;

  const stats: Stat[] = [
    {
      label: "Total Balance",
      amount: formatCurrency(allTime.net),
      icon: Wallet,
      trendIcon: allTime.net >= 0 ? TrendingUp : TrendingDown,
      trend: "All-time income minus expenses",
      trendColor: allTime.net >= 0 ? GOOD : BAD,
    },
    {
      label: "Income This Month",
      amount: formatCurrency(thisMonth.income),
      icon: ArrowDown,
      ...trendFor(
        percentChange(thisMonth.income, lastMonth.income),
        true,
        "No income last month to compare",
      ),
    },
    {
      label: "Expenses This Month",
      amount: formatCurrency(thisMonth.expense),
      icon: ArrowUp,
      ...trendFor(
        percentChange(thisMonth.expense, lastMonth.expense),
        false,
        "No expenses last month to compare",
      ),
    },
    {
      label: "Savings This Month",
      amount: formatCurrency(thisMonth.net),
      icon: PiggyBank,
      trendIcon: HandCoins,
      trend:
        savingsRate === null
          ? "No income this month"
          : `${savingsRate}% savings rate`,
      trendColor: savingsRate !== null && savingsRate < 0 ? BAD : NEUTRAL,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const TrendIcon = stat.trendIcon;

        return (
          <div
            key={stat.label}
            className="flex flex-col rounded-xl border border-line bg-white p-6 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                {stat.label}
              </span>
              <Icon size={16} strokeWidth={1.75} className="text-slate-400" />
            </div>

            <span className="mt-5 text-2xl font-semibold tracking-tight text-ink 2xl:text-3xl">
              {stat.amount}
            </span>

            {stat.trend && (
              <div
                className={`mt-4 flex items-center gap-1.5 text-xs font-medium ${stat.trendColor ?? ""}`}
              >
                {TrendIcon && <TrendIcon size={14} />}
                <span>{stat.trend}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
