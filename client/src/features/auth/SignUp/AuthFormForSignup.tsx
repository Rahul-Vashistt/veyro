import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import useLocalStorage from "../../../hooks/useLocalStorage";
import { signup } from "../../../services/auth.service";
import useAuthStore from "../../../store/useAuth";
import { getPasswordRules } from "../../../utils/passwordRules";
import AuthAlert from "../AuthAlert";
import AuthField from "../AuthField";
import PasswordRequirements from "../PasswordRequirements";
import PasswordToggle from "../PasswordToggle";

export default function AuthFormForSignup() {
  const [fullName, setFullName] = useLocalStorage("signupFullName", "");
  const [email, setEmail] = useLocalStorage("signupEmail", "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!getPasswordRules(password).isValid) {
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
      toast.success("Account created. Check your email to verify your address.");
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
        <AuthAlert message={error} />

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
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          }
          hint={<PasswordRequirements password={password} />}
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
                  passwordsMatch
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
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
