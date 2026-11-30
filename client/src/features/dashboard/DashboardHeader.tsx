import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";

import useAuthStore from "../../store/useAuth";
import { BUDGET_STATE_STYLES } from "../../utils/budgetStatus";
import type { BudgetProgress } from "../../utils/finance";
import { formatCurrency } from "../../utils/formatText";

const getGreeting = (hour: number) => {
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
};

interface DashboardHeaderProps {

    alerts: BudgetProgress[];
}

export default function DashboardHeader({ alerts }: DashboardHeaderProps) {
    const user = useAuthStore((state) => state.user);

    const [isOpen, setIsOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement | null>(null);

    const now = new Date();

    const currentDate = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
    });

    const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? "";

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!panelRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    return (
        <header className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
                    {currentDate}
                </p>

                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
                    {getGreeting(now.getHours())}
                    {firstName && `, ${firstName}`}
                </h1>

                <p className="mt-3 text-slate-600 dark:text-slate-400">
                    Here is where your money stands today.
                </p>
            </div>

            <div ref={panelRef} className="relative self-start lg:self-auto">
                <button
                    type="button"
                    aria-label="View budget alerts"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen((open) => !open)}
                    className="relative flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium transition-colors hover:border-ink dark:bg-slate-900"
                >
                    <Bell size={16} strokeWidth={1.75} />
                    Alerts
                    {alerts.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 font-mono text-[10px] text-paper">
                            {alerts.length}
                        </span>
                    )}
                </button>

                {isOpen && (
                    <div className="absolute right-0 top-14 z-50 w-80 rounded-xl border border-line bg-white p-5 shadow-xl dark:bg-slate-900">
                        <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                            Budget alerts
                        </h2>

                        {alerts.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                You are all caught up. No budgets are close to their limit.
                            </p>
                        ) : (
                            <ul className="flex flex-col divide-y divide-line">
                                {alerts.map((item) => (
                                    <li key={item.budget._id} className="py-3 text-sm first:pt-0">
                                        <p className="font-medium text-ink">
                                            {item.budget.category}
                                        </p>

                                        <p
                                            className={`mt-0.5 text-xs font-medium ${BUDGET_STATE_STYLES[item.state].color}`}
                                        >
                                            {BUDGET_STATE_STYLES[item.state].label} ·{" "}
                                            {formatCurrency(item.spent)} of{" "}
                                            {formatCurrency(item.budget.limit)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <Link
                            to="/budgets"
                            onClick={() => setIsOpen(false)}
                            className="mt-4 inline-block text-xs font-medium text-ink underline underline-offset-4"
                        >
                            Manage budgets
                        </Link>
                    </div>
                )}
            </div>
        </header>
    );
}
