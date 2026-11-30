const STEPS = [
  {
    title: "Create an account",
    text: "Sign up with your email and land on your own private dashboard.",
  },
  {
    title: "Add your money",
    text: "Log income and expenses, then set a monthly limit for the categories you care about.",
  },
  {
    title: "See the picture",
    text: "Read your balance, budgets and trends at a glance, and export your data any time.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
          How it works
        </p>

        <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-5xl">
          Three steps. About two minutes.
        </h2>

        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t border-ink pt-6">
              <span className="font-mono text-xs text-slate-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
