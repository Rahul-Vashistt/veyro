import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import type { AppLayoutContext } from "../components/AppLayout";
import TransactionList from "../features/transactions/TransactionList";
import TransactionLoading from "../components/loading/TransactionLoading";
import { useTransactions } from "../hooks/transactions/useGetTransactions";
import { useDeleteTransaction } from "../hooks/transactions/useDeleteTransaction";
import { useDeleteTransactions } from "../hooks/transactions/useDeleteTransactions";

export default function TransactionsPage() {
  const { onEditTransaction } = useOutletContext<AppLayoutContext>();

  const [transactionCount, setTransactionCount] = useState(5);

  const { data: transactions, isLoading, isError, error } = useTransactions();

  const { mutate: deleteTransaction, isPending: isDeletingTransaction } =
    useDeleteTransaction();

  const { mutate: deleteTransactions, isPending: isDeletingTransactions } =
    useDeleteTransactions();

  const handleDelete = (transactionId: string) => {
    deleteTransaction(transactionId, {
      onSuccess: () => {
        toast.success("Transaction deleted successfully");
      },
      onError: (error) => {
        toast.error(error?.message ?? "Failed to delete transaction");
      },
    });
  };

  const handleDeleteMany = (transactionIds: string[]) => {
    deleteTransactions(transactionIds, {
      onSuccess: (data) => {
        toast.success(
          `${data.deletedCount} ${
            data.deletedCount === 1 ? "transaction" : "transactions"
          } deleted successfully`,
        );
      },
      onError: (error) => {
        toast.error(error?.message ?? "Failed to delete transactions");
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950">
          <section className="flex h-full w-full flex-col gap-5 px-5 pt-10">
          <TransactionLoading count={transactionCount} />
        </section>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950">
          <section className="flex h-full w-full items-center justify-center px-5 pt-10">
          <p className="text-sm text-red-600 dark:text-red-400">
            {error?.message ?? "Something went wrong"}
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <section className="flex h-full w-full flex-col gap-5 px-5 pt-10">
        <TransactionList
          transactions={transactions}
          onTransactionsCountChange={setTransactionCount}
          onEdit={onEditTransaction}
          onDelete={handleDelete}
          onDeleteMany={handleDeleteMany}
          isDeleting={isDeletingTransaction}
          isDeletingMany={isDeletingTransactions}
        />
      </section>
    </div>
  );
}
