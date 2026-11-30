import {
  BriefcaseBusiness,
  Building2,
  CircleEllipsis,
  Clapperboard,
  GraduationCap,
  Gift,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  PiggyBank,
  Plane,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Train,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

interface CategoryMeta {
  icon: LucideIcon;

  color: string;
  iconBg: string;
  iconColor: string;
}

const META: Record<string, CategoryMeta> = {
  "Food & Dining": {
    icon: Utensils,
    color: "#b9663a",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Entertainment: {
    icon: Clapperboard,
    color: "#7d6b9e",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Housing: {
    icon: Home,
    color: "#a8484a",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Utilities & Bills": {
    icon: Zap,
    color: "#b59a3b",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Transport: {
    icon: Train,
    color: "#4a76a0",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Shopping: {
    icon: ShoppingBag,
    color: "#8d6a96",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Health & Medical": {
    icon: HeartPulse,
    color: "#b86f86",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Education: {
    icon: GraduationCap,
    color: "#3f8f94",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Travel: {
    icon: Plane,
    color: "#5b8fae",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Gifts & Donations": {
    icon: Gift,
    color: "#c0606a",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Personal Care": {
    icon: Sparkles,
    color: "#9d6aa8",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Savings & Investments": {
    icon: PiggyBank,
    color: "#4b9486",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Debt & EMIs": {
    icon: Landmark,
    color: "#6f7681",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Other: {
    icon: CircleEllipsis,
    color: "#7c7c76",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Salary: {
    icon: BriefcaseBusiness,
    color: "#3f8a63",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Freelance: {
    icon: Laptop,
    color: "#5c9a58",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Business: {
    icon: Building2,
    color: "#8aa04a",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Investments: {
    icon: TrendingUp,
    color: "#2f7a55",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  Gifts: {
    icon: Gift,
    color: "#6fae8c",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
  "Other Income": {
    icon: Wallet,
    color: "#6bb0a4",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-700 dark:text-slate-300",
  },
};

const FALLBACK = META.Other as CategoryMeta;

export const getCategoryMeta = (category: string): CategoryMeta =>
  META[category] ?? FALLBACK;
