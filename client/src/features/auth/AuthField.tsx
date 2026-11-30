import type { ReactNode } from "react";

interface AuthFieldProps {
  id: string;
  label: string;
  type?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  trailing?: ReactNode;
  hint?: ReactNode;
}

export default function AuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  trailing,
  hint,
}: AuthFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className={`h-12 w-full rounded-lg border border-line bg-transparent px-4 text-sm outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-ink dark:placeholder:text-slate-600 ${
            trailing ? "pr-12" : ""
          }`}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {trailing}
          </div>
        )}
      </div>
      {hint}
    </div>
  );
}
