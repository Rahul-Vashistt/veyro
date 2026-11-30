import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import useLocalStorage from "../../../hooks/useLocalStorage";
import { signup } from "../../../services/auth.service";
import useAuthStore from "../../../store/useAuth";
import AuthField from "../AuthField";

export default function AuthFormForSignup() {
  const [fullName, setFullName] = useLocalStorage("signupFullName", "");
  const [email, setEmail] = useLocalStorage("signupEmail", "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!hasMinLength || !hasUppercase || !hasNumber) {
      setError("Password needs 8+ characters, one uppercase letter and one number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await signup({ fullName, email, password });
      setFullName("");
      setEmail("");
      navigate("/sign-in");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Create your account</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Start tracking your money in under two minutes.
      </p>

      {isAuthenticated && (
        <Link
          to="/dashboard"
          className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
        >
          You are already signed in. Go to dashboard
        </Link>
      )}

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <AuthField
          id="fullName"
          label="Full name"
          value={fullName}
          onChange={setFullName}
          placeholder="Your name"
          autoComplete="name"
        />

        <AuthField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <AuthField
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="p-1 text-slate-400 transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          hint={
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              <Requirement valid={hasMinLength} label="8+ characters" />
              <Requirement valid={hasUppercase} label="1 uppercase" />
              <Requirement valid={hasNumber} label="1 number" />
            </div>
          }
        />

        <AuthField
          id="confirmPassword"
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repeat your password"
          autoComplete="new-password"
          hint={
            confirmPassword.length > 0 && (
              <p
                className={`mt-2 text-xs ${
                  passwordsMatch ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                }`}
              >
                {passwordsMatch ? "Passwords match." : "Passwords do not match."}
              </p>
            )
          }
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-lg bg-ink text-sm font-medium text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{" "}
        <Link to="/sign-in" className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}

function Requirement({ valid, label }: { valid: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Check
        aria-hidden="true"
        strokeWidth={2.25}
        className={`h-3.5 w-3.5 transition-colors ${
          valid ? "text-emerald-600 dark:text-emerald-400" : "text-slate-300 dark:text-slate-700"
        }`}
      />
      <span
        className={`text-xs transition-colors ${
          valid ? "text-slate-700 dark:text-slate-300" : "text-slate-400 dark:text-slate-600"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
