import { Check } from "lucide-react";
import { getPasswordRules } from "../../utils/passwordRules";

function Requirement({ valid, label }: { valid: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Check
        aria-hidden="true"
        strokeWidth={2.25}
        className={`h-3.5 w-3.5 transition-colors ${
          valid
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-slate-300 dark:text-slate-700"
        }`}
      />
      <span
        className={`text-xs transition-colors ${
          valid
            ? "text-slate-700 dark:text-slate-300"
            : "text-slate-400 dark:text-slate-600"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export default function PasswordRequirements({ password }: { password: string }) {
  const rules = getPasswordRules(password);

  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
      <Requirement valid={rules.hasMinLength} label="8+ characters" />
      <Requirement valid={rules.hasUppercase} label="1 uppercase" />
      <Requirement valid={rules.hasNumber} label="1 number" />
    </div>
  );
}
