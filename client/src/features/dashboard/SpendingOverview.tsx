import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Transaction } from "../../types/Transaction";
import {
  formatCompactCurrency,
  formatCurrency,
} from "../../utils/formatText";
import { buildTrend, type TrendPeriod } from "../../utils/finance";

type Period = TrendPeriod;

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: CustomTooltipProps) {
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
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="text-zinc-600 dark:text-zinc-300">
              {item.name}
            </span>
          </div>

          <span className="font-semibold text-ink">
            {formatCurrency(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

interface SpendingOverviewProps {
  transactions: Transaction[];
}

export function SpendingOverview({ transactions }: SpendingOverviewProps) {
  const [period, setPeriod] = useState<Period>("Month");

  const data = buildTrend(transactions, period);

  const hasData = data.some((point) => point.income > 0 || point.expenses > 0);

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-white p-6 sm:p-8 dark:bg-slate-900">

      <div className="relative z-10 mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Spending Overview
          </h2>

          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Income vs Expenses for {period === "Week"
              ? "Current Week"
              : period === "Month"
                ? "Current Month"
                : "Current Year"}
          </p>
        </div>

        <div className="flex w-fit rounded-xl bg-zinc-100 p-1 dark:bg-slate-800">
          {(["Week", "Month", "Year"] as Period[]).map((item) => (
            <button
              key={item}
              onClick={() => setPeriod(item)}
              className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 ${
                period === item
                  ? "bg-white text-ink dark:bg-slate-700 dark:text-white"
                  : "text-zinc-500 hover:text-ink dark:hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 h-40 lg:h-80 w-full">
        {!hasData && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <p className="rounded-xl bg-white px-4 py-2 text-sm text-zinc-500 dark:bg-slate-900 dark:text-zinc-400">
              No transactions in this period yet.
            </p>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%" >
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="incomeGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#3d7348"
                  stopOpacity={0.4}
                />

                <stop
                  offset="100%"
                  stopColor="#3d7348"
                  stopOpacity={0}
                />
              </linearGradient>

              <linearGradient
                id="expenseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#a33d2e"
                  stopOpacity={0.4}
                />

                <stop
                  offset="100%"
                  stopColor="#a33d2e"
                  stopOpacity={0}
                />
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
              tick={{
                fontSize: 11,
              }}
              className="fill-zinc-500 dark:fill-zinc-400"
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              width={60}
              tick={{
                fontSize: 11,
              }}
              className="fill-zinc-500 dark:fill-zinc-400"
              tickFormatter={(value: number) => formatCompactCurrency(value)}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "#94a3b8",
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#3d7348"
              strokeWidth={3}
              fill="url(#incomeGradient)"
              dot={false}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                fill: "#fff",
              }}
              animationDuration={800}
            />

            <Area
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="#a33d2e"
              strokeWidth={3}
              fill="url(#expenseGradient)"
              dot={false}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                fill: "#fff",
              }}
              animationDuration={800}
              animationBegin={100}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="relative z-10 mt-5 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Income
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Expenses
          </span>
        </div>
      </div>
    </div>
  );
}