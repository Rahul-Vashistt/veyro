import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { verifyEmail } from "../../../services/auth.service";
import useAuthStore from "../../../store/useAuth";

type Status = "loading" | "success" | "error";

export default function VerifyEmailStatus() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const [status, setStatus] = useState<Status>(token ? "loading" : "error");
  const [message, setMessage] = useState(
    token ? "" : "This verification link is missing or incomplete.",
  );

  const started = useRef(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    if (!token || started.current) return;

    started.current = true;

    verifyEmail(token)
      .then(async () => {
        setStatus("success");
        await checkAuth();
      })
      .catch((err: unknown) => {
        setStatus("error");
        setMessage(
          err instanceof Error ? err.message : "Something went wrong. Please try again.",
        );
      });
  }, [token, checkAuth]);

  if (status === "loading") {
    return (
      <>
        <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin" strokeWidth={1.5} />
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em]">Verifying</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Hold on while we confirm your email address.
        </p>
      </>
    );
  }

  if (status === "success") {
    return (
      <>
        <CheckCircle2
          aria-hidden="true"
          className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
          strokeWidth={1.5}
        />
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em]">Email verified</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Your address is confirmed. You are all set.
        </p>
        <Link
          to={isAuthenticated ? "/dashboard" : "/sign-in"}
          className="mt-8 inline-flex h-12 items-center rounded-lg bg-ink px-6 text-sm font-medium text-paper transition-opacity hover:opacity-85"
        >
          {isAuthenticated ? "Go to dashboard" : "Sign in"}
        </Link>
      </>
    );
  }

  return (
    <>
      <XCircle
        aria-hidden="true"
        className="h-8 w-8 text-red-600 dark:text-red-400"
        strokeWidth={1.5}
      />
      <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em]">Link not valid</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{message}</p>
      <Link
        to={isAuthenticated ? "/settings" : "/sign-in"}
        className="mt-8 inline-block text-sm font-medium text-ink underline underline-offset-4"
      >
        {isAuthenticated ? "Request a new link in settings" : "Back to sign in"}
      </Link>
    </>
  );
}
