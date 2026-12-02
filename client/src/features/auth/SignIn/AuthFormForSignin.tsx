import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useLocalStorage from "../../../hooks/useLocalStorage";
import { signin } from "../../../services/auth.service";
import useAuthStore from "../../../store/useAuth";
import AuthAlert from "../AuthAlert";
import AuthField from "../AuthField";
import PasswordToggle from "../PasswordToggle";

export default function AuthFormForSignin() {
  const [email, setEmail] = useLocalStorage("signinEmail", "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signin({ email, password });
      await checkAuth();
      setEmail("");
      setPassword("");
      navigate("/dashboard");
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
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Welcome back</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Sign in to continue to your dashboard.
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

        <AuthField
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={setPassword}
          placeholder="Your password"
          autoComplete="current-password"
          trailing={
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          }
          hint={
            <div className="mt-3 text-right">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-ink dark:text-slate-400"
              >
                Forgot password?
              </Link>
            </div>
          }
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-lg bg-ink text-sm font-medium text-paper transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-sm text-slate-600 dark:text-slate-400">
        New to Veyro?{" "}
        <Link to="/sign-up" className="font-medium text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
