import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Download, LogOut, Moon, Sun, Trash2 } from "lucide-react";

import ConfirmDialog from "../components/ConfirmDialog";
import { resendVerification } from "../services/auth.service";
import { useTheme } from "../context/useTheme";
import { useBudgets } from "../hooks/budgets/useBudgets";
import { useTransactions } from "../hooks/transactions/useGetTransactions";
import {
  useDeleteAllData,
  useUpdateProfile,
} from "../hooks/user/useUserSettings";
import useAuthStore from "../store/useAuth";
import usePreferences, {
  CURRENCIES,
  type CurrencyCode,
} from "../store/usePreferences";
import {
  downloadFile,
  exportToJson,
  transactionsToCsv,
} from "../utils/exportData";
import { toDateInputValue } from "../utils/finance";
import { formatCurrency } from "../utils/formatText";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-white p-6 dark:bg-slate-900 sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight text-ink">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      )}

      <div className="mt-5">{children}</div>
    </section>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none transition focus:border-ink dark:bg-slate-800 dark:text-zinc-100";

const buttonClass =
  "flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-800 dark:text-zinc-200 dark:hover:bg-slate-700";

export default function SettingsPage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const { isDark, toggleTheme } = useTheme();

  const currency = usePreferences((state) => state.currency);
  const setCurrency = usePreferences((state) => state.setCurrency);

  const transactionsQuery = useTransactions();
  const budgetsQuery = useBudgets();

  const { mutate: updateProfile, isPending: isSavingProfile } =
    useUpdateProfile();
  const { mutate: deleteAllData, isPending: isDeletingData } =
    useDeleteAllData();

  const { mutate: sendVerification, isPending: isSendingVerification } =
    useMutation({ mutationFn: resendVerification });

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const transactions = transactionsQuery.data ?? [];
  const budgets = budgetsQuery.data ?? [];

  const canExport = !transactionsQuery.isLoading && !budgetsQuery.isLoading;

  const trimmedName = fullName.trim();
  const nameChanged = trimmedName !== (user?.fullName ?? "");

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!trimmedName) {
      toast.error("Full name can't be blank");
      return;
    }

    updateProfile(trimmedName, {
      onSuccess: () => toast.success("Profile updated"),
      onError: (error) => toast.error(error.message),
    });
  };

  const handleExportCsv = () => {
    if (transactions.length === 0) {
      toast.info("You have no transactions to export yet");
      return;
    }

    downloadFile(
      `veyro-transactions-${toDateInputValue()}.csv`,
      transactionsToCsv(transactions),
      "text/csv",
    );
  };

  const handleExportJson = () => {
    if (transactions.length === 0 && budgets.length === 0) {
      toast.info("You have no data to export yet");
      return;
    }

    downloadFile(
      `veyro-backup-${toDateInputValue()}.json`,
      exportToJson(transactions, budgets),
      "application/json",
    );
  };

  const handleDeleteAll = () => {
    deleteAllData(undefined, {
      onSuccess: (result) => {
        toast.success(
          `Deleted ${result.deletedTransactions} transactions and ${result.deletedBudgets} budgets`,
        );
        setIsConfirmingDelete(false);
      },
      onError: (error) => {
        toast.error(error.message);
        setIsConfirmingDelete(false);
      },
    });
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      navigate("/sign-in", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-10">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-ink  sm:text-4xl">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400  sm:text-base">
            Manage your profile, display preferences and data.
          </p>
        </header>

        <Card title="Profile">
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="settingsFullName"
                className="text-sm font-semibold text-ink"
              >
                Full name
              </label>

              <input
                id="settingsFullName"
                type="text"
                value={fullName}
                maxLength={80}
                onChange={(event) => setFullName(event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="settingsEmail"
                className="text-sm font-semibold text-ink"
              >
                Email
              </label>

              <input
                id="settingsEmail"
                type="email"
                value={user?.email ?? ""}
                readOnly
                disabled
                className={`${inputClass} cursor-not-allowed opacity-70`}
              />

              {user?.isVerified ? (
                <p className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                  <BadgeCheck size={14} aria-hidden="true" />
                  Email verified
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>Your email is not verified yet.</span>
                  <button
                    type="button"
                    disabled={isSendingVerification}
                    onClick={() =>
                      sendVerification(undefined, {
                        onSuccess: () =>
                          toast.success("Verification email sent. Check your inbox."),
                        onError: (error) => toast.error(error.message),
                      })
                    }
                    className="font-semibold text-ink underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSendingVerification ? "Sending..." : "Verify email"}
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!nameChanged || isSavingProfile}
              className="h-11 self-start rounded-xl bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSavingProfile ? "Saving..." : "Save profile"}
            </button>
          </form>
        </Card>

        <Card
          title="Appearance"
          description="Saved in this browser."
        >
          <button
            type="button"
            onClick={toggleTheme}
            className={buttonClass}
            aria-pressed={isDark}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            {isDark ? "Switch to light mode" : "Switch to dark mode"}
          </button>
        </Card>

        <Card
          title="Currency"
          description="Changes how amounts are displayed in this browser. Existing amounts are not converted."
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={currency}
              onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
              aria-label="Display currency"
              className={`${inputClass} sm:max-w-xs`}
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>

            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Preview:{" "}
              <span className="font-semibold text-ink">
                {formatCurrency(123456.5, { decimals: "always" })}
              </span>
            </p>
          </div>
        </Card>

        <Card
          title="Your data"
          description="Download a copy of what's stored in your account, or clear it."
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!canExport}
              className={buttonClass}
            >
              <Download size={18} />
              Export transactions (CSV)
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              disabled={!canExport}
              className={buttonClass}
            >
              <Download size={18} />
              Full backup (JSON)
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900/60 dark:bg-red-950/20">
            <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
              Delete all data
            </h3>

            <p className="mt-1 text-sm text-red-700/80 dark:text-red-400/80">
              Permanently removes all of your transactions and budgets. Your
              account stays.
            </p>

            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              className="mt-3 flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Trash2 size={16} />
              Delete all data
            </button>
          </div>
        </Card>

        <Card title="Session">
          <button type="button" onClick={handleSignOut} className={buttonClass}>
            <LogOut size={18} />
            Sign out
          </button>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={isConfirmingDelete}
        title="Delete all your data?"
        description="This permanently removes every transaction and budget in your account. This cannot be undone. Consider exporting a backup first."
        confirmLabel="Delete everything"
        pendingLabel="Deleting..."
        isPending={isDeletingData}
        onConfirm={handleDeleteAll}
        onCancel={() => setIsConfirmingDelete(false)}
      />
    </div>
  );
}
