import type { Budget } from "../types/Budget";
import type { Transaction } from "../types/Transaction";

const FORMULA_START = /^[=+\-@\t\r]/;

function csvCell(value: string | number): string {
  let text = String(value);

  if (typeof value === "string" && FORMULA_START.test(text)) {
    text = `'${text}`;
  }

  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const header = [
    "Date",
    "Description",
    "Type",
    "Category",
    "Payment Method",
    "Amount",
  ];

  const rows = transactions.map((transaction) => [
    transaction.transactionDate,
    transaction.description,
    transaction.transactionType,
    transaction.category,
    transaction.paymentMethod,
    transaction.amount,
  ]);

  return [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function exportToJson(
  transactions: Transaction[],
  budgets: Budget[],
): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      transactions: transactions.map(
        ({ description, category, paymentMethod, transactionType, amount, transactionDate }) => ({
          description,
          category,
          paymentMethod,
          transactionType,
          amount,
          transactionDate,
        }),
      ),
      budgets: budgets.map(({ category, limit }) => ({ category, limit })),
    },
    null,
    2,
  );
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
