import FeatureCard from "./FeatureCard";
import { features } from "./features";

export default function FeatureGrid() {
  return (
    <section id="features" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
          What you get
        </p>

        <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-5xl">
          Everything you need to manage money. Nothing you don't.
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
