import {
  LayoutDashboard,
  Receipt,
  Wallet,
  Plus,
  ChartNoAxesCombined,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation: { name: string; to: string; icon: LucideIcon }[] = [
  { name: "Home", to: "/dashboard", icon: LayoutDashboard },
  { name: "Activity", to: "/transactions", icon: Receipt },
  { name: "Budgets", to: "/budgets", icon: Wallet },
  { name: "Analytics", to: "/analytics", icon: ChartNoAxesCombined },
];

interface MobileNavProps {
  onAddTransaction: () => void;
}

function Item({ name, to, icon: Icon }: { name: string; to: string; icon: LucideIcon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center gap-1 transition-colors ${
          isActive ? "text-ink" : "text-slate-400"
        }`
      }
    >
      <Icon size={20} strokeWidth={1.75} />
      <span className="text-[10px] font-medium">{name}</span>
    </NavLink>
  );
}

export default function MobileNav({ onAddTransaction }: MobileNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-20 items-center border-t border-line bg-paper/95 px-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-md xl:hidden">
      <div className="flex flex-1 items-center justify-around">
        {navigation.slice(0, 2).map((item) => (
          <Item key={item.to} {...item} />
        ))}
      </div>

      <div className="flex w-20 shrink-0 items-center justify-center">
        <button
          type="button"
          onClick={onAddTransaction}
          aria-label="Add transaction"
          className="group -mt-8 flex h-12 w-12 items-center justify-center rounded-lg bg-ink text-paper shadow-lg transition-opacity hover:opacity-85"
        >
          <Plus
            size={22}
            strokeWidth={2}
            className="transition-transform duration-300 group-hover:rotate-90 group-hover:delay-75"
          />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-around">
        {navigation.slice(2).map((item) => (
          <Item key={item.to} {...item} />
        ))}
      </div>
    </nav>
  );
}
