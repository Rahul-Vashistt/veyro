import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const ROWS = [
  { name: "Salary", category: "Income", date: "01 Nov", amount: "+85,000", income: true },
  { name: "Rent", category: "Housing", date: "02 Nov", amount: "−22,000", income: false },
  { name: "Groceries", category: "Food & Dining", date: "04 Nov", amount: "−3,420", income: false },
  { name: "Metro pass", category: "Transport", date: "06 Nov", amount: "−1,200", income: false },
  { name: "Electricity", category: "Utilities & Bills", date: "08 Nov", amount: "−2,150", income: false },
];

const BUDGETS = [
  { name: "Housing", used: 22000, limit: 25000 },
  { name: "Food & Dining", used: 9800, limit: 12000 },
  { name: "Transport", used: 4100, limit: 4000 },
];

export default function HeroSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 pt-20 md:pt-28">
      <p className="rise font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
        Personal finance, minus the noise
      </p>

      <h1 className="rise mt-6 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-7xl lg:text-[5.5rem]">
        Know exactly where your money goes.
      </h1>

      <p className="rise mt-8 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
        Veyro tracks income and spending, holds you to monthly budgets, and
        turns the numbers into a clear picture. Nothing to configure.
      </p>

      <div className="rise mt-10 flex flex-wrap items-center gap-3">
        <Link
          to="/sign-up"
          className="group inline-flex items-center gap-2 rounded-lg bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-85"
        >
          Start for free
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          to="/sign-in"
          className="rounded-lg border border-line px-6 py-3.5 text-sm font-medium transition-colors hover:border-ink"
        >
          Sign in
        </Link>
      </div>

      <div className="rise mt-20 overflow-hidden rounded-xl border border-line bg-white shadow-xl dark:bg-slate-900">
        <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Balance</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">₹1,24,500</p>
          </div>
          <div className="p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Income</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-400">₹85,000</p>
          </div>
          <div className="p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Expenses</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-red-600 dark:text-red-400">₹42,300</p>
          </div>
        </div>

        <div className="grid border-t border-line md:grid-cols-5">
          <div className="md:col-span-3 md:border-r md:border-line">
            <div className="flex items-center justify-between px-6 py-4">
              <p className="text-sm font-medium">Recent activity</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">November</p>
            </div>
            <ul className="divide-y divide-line border-t border-line">
              {ROWS.map((row) => (
                <li key={row.name} className="flex items-center justify-between px-6 py-3.5">
                  <div>
                    <p className="text-sm font-medium">{row.name}</p>
                    <p className="text-xs text-slate-500">
                      {row.category} · {row.date}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      row.income ? "text-emerald-700 dark:text-emerald-400" : ""
                    }`}
                  >
                    {row.amount}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-line md:col-span-2 md:border-t-0">
            <div className="px-6 py-4">
              <p className="text-sm font-medium">Budgets</p>
            </div>
            <ul className="space-y-5 border-t border-line p-6">
              {BUDGETS.map((budget) => {
                const over = budget.used > budget.limit;
                const pct = Math.min(100, (budget.used / budget.limit) * 100);
                return (
                  <li key={budget.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>{budget.name}</span>
                      <span className={over ? "text-red-600 dark:text-red-400" : "text-slate-500"}>
                        {budget.used.toLocaleString("en-IN")} / {budget.limit.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="h-1 w-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${over ? "bg-red-500" : "bg-ink"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
