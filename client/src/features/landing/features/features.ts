export interface Feature {
  id: number;
  title: string;
  description: string;
}

export const features: Feature[] = [
  {
    id: 1,
    title: "Every expense, logged",
    description:
      "Add a transaction in seconds. Search, filter and sort your full history whenever you need it.",
  },
  {
    id: 2,
    title: "Monthly budgets",
    description:
      "Set a limit per category and see what is left before you overspend.",
  },
  {
    id: 3,
    title: "Income, tracked",
    description:
      "Record every source of income and see how money moves in and out each month.",
  },
  {
    id: 4,
    title: "One clear dashboard",
    description:
      "Balance, recent activity, budgets and a plain-language insight the moment you sign in.",
  },
  {
    id: 5,
    title: "Charts that explain",
    description:
      "Trends, category breakdowns and your largest expenses over any date range you choose.",
  },
  {
    id: 6,
    title: "Private by default",
    description:
      "Your data belongs to your account alone. Export it or delete it whenever you like.",
  },
];
