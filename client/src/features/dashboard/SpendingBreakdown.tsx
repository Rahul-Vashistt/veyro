import { ResponsiveContainer, PieChart, Pie, Tooltip, Sector } from "recharts";
import type { Transaction } from "../../types/Transaction";
import { formatCurrency } from "../../utils/formatText";
import {
  expensesByCategory,
  filterByMonth,
  getMonthRef,
} from "../../utils/finance";
import { getCategoryMeta } from "../../utils/categoryMeta";

interface SpendingCategory {
  category: string;
  amount: number;
  color: string;
}

const MAX_SLICES = 5;
const OTHERS_COLOR = "#a1a1aa";

function buildCategories(transactions: Transaction[]): SpendingCategory[] {
  const totals = expensesByCategory(
    filterByMonth(transactions, getMonthRef()),
  );

  const top = totals.slice(0, MAX_SLICES).map((item) => ({
    category: item.category,
    amount: item.amount,
    color: getCategoryMeta(item.category).color,
  }));

  const rest = totals.slice(MAX_SLICES);

  if (rest.length > 0) {
    top.push({
      category: "Others",
      amount: rest.reduce((sum, item) => sum + item.amount, 0),
      color: OTHERS_COLOR,
    });
  }

  return top;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      category: string;
      amount: number;
      percentage: number;
      color: string;
    };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: item.color,
          }}
        />

        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
          {item.category}
        </span>
      </div>

      <p className="mt-2 text-lg font-semibold text-ink">
        {formatCurrency(item.amount)}
      </p>

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        {item.percentage}% of total spending
      </p>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-700">
        <div
          className="h-full rounded-full"
          style={{
            width: `${item.percentage}%`,
            backgroundColor: item.color,
          }}
        />
      </div>
    </div>
  );
}

interface SpendingBreakdownProps {
  transactions: Transaction[];
}

export default function SpendingBreakdown({
  transactions,
}: SpendingBreakdownProps) {
  const spendingCategories = buildCategories(transactions);

  const totalSpent = spendingCategories.reduce(
    (total, item) => total + item.amount,
    0,
  );

  const data = spendingCategories.map((item) => ({
    ...item,
    percentage: Math.round((item.amount / totalSpent) * 100),
  }));

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-white p-6 sm:p-8 dark:bg-slate-900 mb-5">
      <h2 className="relative z-10 text-ink font-semibold text-xl mb-10">
        Where Your Money Goes
      </h2>

      {data.length === 0 && (
        <p className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No expenses recorded this month yet.
        </p>
      )}

      {data.length > 0 && (
      <div className="relative z-10 w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              cx="50%"
              cy="50%"
              outerRadius="82%"
              innerRadius="64%"
              paddingAngle={3}
              cornerRadius={6}
              data={data}
              dataKey="amount"
              nameKey="category"
              shape={(props) => (
                <Sector
                  {...props}
                  fill={props.payload.color}
                  fillOpacity={props.isActive ? 0 : 1}
                  stroke={props.isActive ? props.payload.color : "none"}
                  strokeWidth={props.isActive ? 2 : 0}
                />
              )}
            />

            <text
              x="50%"
              y="47%"
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-950 text-2xl font-semibold dark:fill-zinc-50"
            >
              {formatCurrency(totalSpent)}
            </text>

            <text
              x="50%"
              y="57%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-zinc-500 text-xs font-medium dark:fill-zinc-400"
            >
              Total Spent
            </text>

            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      )}

      <div className="mt-4 space-y-3">
        {data.map((item) => (
          <div
            key={item.category}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {item.category}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-ink">
                {formatCurrency(item.amount)}
              </span>

              <span className="w-10 text-right text-sm font-semibold text-zinc-500">
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
