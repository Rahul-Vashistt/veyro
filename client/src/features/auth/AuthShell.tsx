import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo";
import ThemeToggle from "../../components/ThemeToggle";

interface AuthShellProps {
  quote: string;
  children: ReactNode;
}

export default function AuthShell({ quote, children }: AuthShellProps) {
  return (
    <main className="grid min-h-screen bg-paper text-ink lg:grid-cols-[5fr_6fr]">
      <aside className="relative hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <Link to="/" aria-label="Veyro home" className="inline-block">
          <span className="inline-block rounded-lg bg-slate-950 px-4 py-3 dark:bg-slate-100">
            <Logo className="h-7" />
          </span>
        </Link>

        <div>
          <p className="max-w-md text-4xl font-semibold leading-[1.1] tracking-[-0.03em]">
            {quote}
          </p>
          <div className="mt-10 h-px w-16 bg-paper/40" />
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.18em] opacity-60">
            Income · Expenses · Budgets
          </p>
        </div>
      </aside>

      <section className="relative flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Veyro home" className="lg:invisible">
            <Logo className="h-6" />
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </section>
    </main>
  );
}
