import {
  FileText,
  ListSortDescending,
  Plus,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import useLocalStorage from "../hooks/useLocalStorage";
import {
  categories,
  PAYMENT_METHODS,
  type Category,
  type CreateTransaction,
  type PaymentMethod,
  type Transaction,
  type TransactionType,
} from "../types/Transaction";
import { useCreateTransaction } from "../hooks/transactions/useCreateTransaction";
import { useUpdateTransaction } from "../hooks/transactions/useUpdateTransaction";
import { getCurrencySymbol } from "../utils/formatText";
import { parseTransactionDate, toDateInputValue } from "../utils/finance";

const MAX_DESCRIPTION_LENGTH = 120;

interface AddTransactionProps {
  isOpen: boolean;

  transactionToEdit?: Transaction | null;
  onClose: () => void;
  onOpen: () => void;
}

export default function AddTransaction({
  isOpen,
  transactionToEdit = null,
  onClose,
  onOpen,
}: AddTransactionProps) {
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Add transaction"
        className={`
          group fixed bottom-6 right-6 z-50 hidden h-14 w-14 items-center
          overflow-hidden rounded-xl bg-ink text-paper
          shadow-lg transition-all duration-300 hover:w-52
          xl:flex
          ${isOpen ? "pointer-events-none opacity-0" : "opacity-100"}
        `}
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center">
          <Plus
            size={22}
            strokeWidth={2}
            className="transition-transform duration-300 group-hover:-rotate-90 group-hover:delay-75"
          />
        </span>

        <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          Add Transaction
        </span>
      </button>

      {isOpen && (
        <TransactionForm
          key={transactionToEdit?._id ?? "new"}
          transaction={transactionToEdit ?? null}
          onClose={onClose}
        />
      )}
    </>
  );
}

interface TransactionFormProps {
  transaction: Transaction | null;
  onClose: () => void;
}

function TransactionForm({ transaction, onClose }: TransactionFormProps) {
  const isEditing = transaction !== null;

  const { mutate: create, isPending: isCreating } = useCreateTransaction();
  const { mutate: update, isPending: isUpdating } = useUpdateTransaction();

  const isPending = isCreating || isUpdating;

  const [storedIsExpense, setStoredIsExpense] = useLocalStorage(
    "isExpense",
    true,
  );

  const [isExpense, setIsExpense] = useState<boolean>(
    transaction ? transaction.transactionType === "Expense" : storedIsExpense,
  );

  const incomeCategories = categories.Income;
  const expenseCategories = categories.Expense;

  const [description, setDescription] = useState(
    transaction?.description ?? "",
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : "",
  );

  const [category, setCategory] = useState<Category>(
    transaction?.category ??
      (isExpense ? expenseCategories[0] : incomeCategories[0]),
  );

  const [transactionDate, setTransactionDate] = useState(() => {
    const parsed = parseTransactionDate(transaction?.transactionDate);

    return parsed ? toDateInputValue(parsed) : toDateInputValue();
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    transaction?.paymentMethod ?? PAYMENT_METHODS[0],
  );

  const transactionType: TransactionType = isExpense ? "Expense" : "Income";

  const handleTransactionTypeChange = (expense: boolean) => {
    setIsExpense(expense);
    setCategory(expense ? expenseCategories[0] : incomeCategories[0]);

    if (!isEditing) setStoredIsExpense(expense);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedDescription = description.trim();
    const parsedAmount = Number(amount);

    if (!trimmedDescription) {
      toast.error("Please enter a description");
      return;
    }

    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      toast.error(
        `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer`,
      );
      return;
    }

    if (!amount || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    if (!parseTransactionDate(transactionDate)) {
      toast.error("Please choose a valid date");
      return;
    }

    const data: CreateTransaction = {
      description: trimmedDescription,
      amount: parsedAmount,
      category,
      paymentMethod,
      transactionType,
      transactionDate,
    };

    if (transaction) {
      update(
        { id: transaction._id, data },
        {
          onSuccess: () => {
            toast.success("Transaction updated");
            onClose();
          },
          onError: (error) => {
            toast.error(error.message ?? "Failed to update transaction");
          },
        },
      );

      return;
    }

    create(data, {
      onSuccess: () => {
        toast.success("Transaction added");
        onClose();
      },
      onError: (error) => {
        toast.error(error.message ?? "Failed to save transaction");
      },
    });
  };

  return (
      <section
        className="
          fixed inset-0 z-60 flex items-end justify-center
          sm:items-center sm:p-4
        "
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close transaction form"
          className="absolute inset-0 cursor-default bg-black/50"
        />

        <form
          onSubmit={handleSubmit}
          className="
            relative z-10 flex w-full flex-col
            rounded-t-xl bg-white shadow-2xl
            dark:bg-slate-900
            sm:max-h-[90vh] sm:max-w-lg sm:rounded-xl
            md:max-w-xl
          "
        >
          <div
            className="
              flex items-center justify-between border-b
              border-line px-4 py-4
              dark:border-slate-600
              sm:px-6
            "
          >
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {isEditing ? "Edit Transaction" : "New Transaction"}
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-300 sm:text-sm">
                {isEditing ? "Update the details of this transaction" : "Add a new income or expense"}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="
                ml-4 flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl text-zinc-500 transition-all
                hover:bg-zinc-100 hover:text-zinc-900

                dark:text-zinc-300 dark:hover:bg-slate-800 dark:hover:text-white
              "
              aria-label="Close transaction form"
            >
              <X size={22} />
            </button>
          </div>

          <div
            className="
              flex flex-col gap-4 overflow-y-auto px-4 py-4
              pb-[calc(1rem+env(safe-area-inset-bottom))]
              sm:max-h-[calc(90vh-73px)] sm:px-6 sm:py-5
            "
          >
            <div className="flex w-full rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleTransactionTypeChange(true)}
                className={`
                  w-1/2 rounded-xl px-4 py-3 text-sm font-semibold
                  transition-all duration-200
                  ${
                    isExpense
                      ? "bg-ink text-paper"
                      : "text-zinc-600 hover:text-ink dark:hover:text-paper"
                  }
                `}
              >
                Expense
              </button>

              <button
                type="button"
                onClick={() => handleTransactionTypeChange(false)}
                className={`
                  w-1/2 rounded-xl px-4 py-3 text-sm font-semibold
                  transition-all duration-200
                  ${
                    !isExpense
                      ? "bg-ink text-paper"
                      : "text-zinc-600 hover:text-ink dark:hover:text-paper"
                  }
                `}
              >
                Income
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="transactionDesc"
                className="text-sm font-semibold text-ink"
              >
                Description
              </label>

              <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
                <FileText
                  size={22}
                  className="pointer-events-none absolute left-3 text-zinc-500 dark:text-zinc-300"
                />

                <input
                  type="text"
                  id="transactionDesc"
                  name="description"
                  placeholder={isExpense ? "Lunch at Cafe" : "Salary"} value={description} onChange={(e) => setDescription(e.target.value)} required maxLength={MAX_DESCRIPTION_LENGTH}
                  className="
                    w-full min-w-0 bg-transparent pl-9 text-sm
                    text-zinc-800 outline-none
                    placeholder:text-zinc-500
                    dark:text-zinc-200
                  "
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="transactionAmt"
                className="text-sm font-semibold text-ink"
              >
                Amount
              </label>

              <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
                <span aria-hidden="true" className="pointer-events-none absolute left-3 flex w-[22px] justify-center text-lg font-semibold leading-none text-zinc-500 dark:text-zinc-300">{getCurrencySymbol()}</span>

                <input
                  type="number"
                  id="transactionAmt"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="
                    w-full min-w-0 bg-transparent pl-9 text-sm
                    text-zinc-800 outline-none
                    placeholder:text-zinc-500
                    dark:text-zinc-200
                  "
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <label
                  htmlFor="transactionCateg"
                  className="text-sm font-semibold text-ink"
                >
                  Category
                </label>

                <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
                  <ListSortDescending
                    size={22}
                    className="pointer-events-none absolute left-3 text-zinc-500 dark:text-zinc-300"
                  />

                  <select
                    id="transactionCateg"
                    name="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="
                      w-full min-w-0 appearance-none bg-transparent
                      pl-9 pr-1 text-sm text-zinc-800 outline-none
                      dark:text-zinc-200
                    "
                  >
                    {(isExpense ? expenseCategories : incomeCategories).map(
                      (cat) => (
                        <option
                          key={cat}
                          value={cat}
                          className="text-ink"
                        >
                          {cat}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <label
                  htmlFor="transactionDate"
                  className="text-sm font-semibold text-ink"
                >
                  Date
                </label>

                <div className="rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
                  <input
                    type="date"
                    id="transactionDate"
                    name="transactionDate"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    required
                    className="
                      w-full min-w-0 bg-transparent text-sm
                      text-zinc-800 outline-none
                      dark:text-zinc-200
                    "
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="transactionPaymentMethod"
                className="text-sm font-semibold text-ink"
              >
                Payment Method
              </label>

              <div className="relative flex items-center rounded-2xl border border-line bg-slate-100/50 px-3 py-3 dark:bg-slate-800/50">
                <WalletCards
                  size={22}
                  className="pointer-events-none absolute left-3 text-zinc-500 dark:text-zinc-300"
                />

                <select
                  id="transactionPaymentMethod"
                  name="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="
                    w-full min-w-0 appearance-none bg-transparent
                    pl-9 pr-1 text-sm text-zinc-800 outline-none
                    dark:text-zinc-200
                  "
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option
                      key={method}
                      value={method}
                      className="text-ink"
                    >
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="
                mt-1 w-full rounded-2xl bg-ink py-3.5
                text-sm font-semibold text-paper shadow-sm
                transition-all duration-200
                hover:opacity-85
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {isPending ? "Saving Transaction..." : isEditing ? "Save Changes" : "Save Transaction"}
            </button>
          </div>
        </form>
      </section>
  );
}
