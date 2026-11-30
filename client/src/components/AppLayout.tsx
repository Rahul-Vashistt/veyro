import MobileHeader from "./MobileHeader";
import MobileNav from "./MobileNav";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useState } from "react";
import AddTransaction from "./AddTransaction";
import { Toaster } from "sonner";
import type { Transaction } from "../types/Transaction";

export interface AppLayoutContext {
  onEditTransaction: (transaction: Transaction) => void;
}

export default function AppLayout() {
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);
  const [transactionToEdit, setTransactionToEdit] =
    useState<Transaction | null>(null);

  const openNew = () => {
    setTransactionToEdit(null);
    setIsAddingTransaction(true);
  };

  const openEdit = (transaction: Transaction) => {
    setTransactionToEdit(transaction);
    setIsAddingTransaction(true);
  };

  const close = () => {
    setIsAddingTransaction(false);
    setTransactionToEdit(null);
  };

  const outletContext: AppLayoutContext = { onEditTransaction: openEdit };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Toaster position="top-right" richColors toastOptions={{ style: { borderRadius: "8px", fontFamily: "var(--font-sans)" } }} />

      <AddTransaction
        isOpen={isAddingTransaction}
        transactionToEdit={transactionToEdit}
        onClose={close}
        onOpen={openNew}
      />

      <Sidebar />

      <MobileHeader />

      <MobileNav onAddTransaction={openNew} />

      <main className="min-h-screen pt-16 pb-24 xl:ml-64 xl:pt-0 xl:pb-0">
        <Outlet context={outletContext} />
      </main>
    </div>
  );
}
