import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { forgotPassword } from "../../../services/auth.service";
import AuthAlert from "../AuthAlert";
import AuthField from "../AuthField";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await forgotPassword(email);
      setIsSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSent) {
    return (
      <>
        <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-line">
          <Mail aria-hidden="true" size={20} strokeWidth={1.75} />
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em]">Check your email</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          If an account exists for {email}, a reset link is on its way. It stays valid for one hour.
        </p>
        <Link
          to="/sign-in"
          className="mt-8 inline-block text-sm font-medium text-ink underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Forgot your password</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Enter your email and we will send you a link to choose a new one.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <AuthAlert message={error} />

        <AuthField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-lg bg-ink text-sm font-medium text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-8 text-sm text-slate-600 dark:text-slate-400">
        Remembered it?{" "}
        <Link to="/sign-in" className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}
