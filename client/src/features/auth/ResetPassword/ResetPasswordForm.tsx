import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { resetPassword } from "../../../services/auth.service";
import { getPasswordRules } from "../../../utils/passwordRules";
import AuthAlert from "../AuthAlert";
import AuthField from "../AuthField";
import PasswordRequirements from "../PasswordRequirements";
import PasswordToggle from "../PasswordToggle";

export default function ResetPasswordForm() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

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
      await resetPassword({ token, password });
      toast.success("Password updated. Sign in with your new password.");
      navigate("/sign-in", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <>
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">Link not valid</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          This reset link is missing or incomplete. Request a new one to continue.
        </p>
        <Link
          to="/forgot-password"
          className="mt-8 inline-block text-sm font-medium text-ink underline underline-offset-4"
        >
          Request a new link
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-[-0.03em]">Choose a new password</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Pick something you have not used before. You will be signed out everywhere else.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <AuthAlert message={error} />

        <AuthField
          id="password"
          label="New password"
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
          {isSubmitting ? "Updating…" : "Update password"}
        </button>
      </form>
    </>
  );
}
