import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="px-6 pb-24">
      <div className="mx-auto max-w-6xl rounded-xl bg-ink px-8 py-16 text-paper md:px-16 md:py-24">
        <h2 className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.03em] md:text-6xl">
          Take control of your money today.
        </h2>

        <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-70">
          Free to start. Set up in minutes. Your data stays yours.
        </p>

        <Link
          to="/sign-up"
          className="group mt-10 inline-flex items-center gap-2 rounded-lg bg-paper px-6 py-3.5 text-sm font-medium text-ink transition-opacity hover:opacity-90"
        >
          Create your account
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
