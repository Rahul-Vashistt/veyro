import type { Feature } from "./features";

interface FeatureCardProps {
  feature: Feature;
}

export default function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <div className="bg-paper p-8 md:p-10">
      <p className="font-mono text-xs text-slate-500">
        {String(feature.id).padStart(2, "0")}
      </p>

      <h3 className="mt-10 text-xl font-semibold tracking-tight">
        {feature.title}
      </h3>

      <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">
        {feature.description}
      </p>
    </div>
  );
}
