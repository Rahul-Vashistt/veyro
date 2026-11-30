import { Lightbulb } from "lucide-react";

interface SmartInsightProps {
  message: string;
}

export default function SmartInsight({ message }: SmartInsightProps) {
  return (
    <section className="mb-5 rounded-xl bg-ink p-6 text-paper">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] opacity-60">
        <Lightbulb size={14} strokeWidth={1.75} />
        Insight
      </div>
      <p className="mt-4 text-[15px] leading-relaxed">{message}</p>
    </section>
  );
}
