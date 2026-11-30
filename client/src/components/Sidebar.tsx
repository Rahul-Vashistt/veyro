import {
  LayoutDashboard,
  Receipt,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import useAuthStore from "../store/useAuth";

const navigation: { name: string; to: string; icon: LucideIcon }[] = [
  { name: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { name: "Transactions", to: "/transactions", icon: Receipt },
  { name: "Budgets", to: "/budgets", icon: Wallet },
  { name: "Analytics", to: "/analytics", icon: ChartNoAxesCombined },
  { name: "Settings", to: "/settings", icon: Settings },
];

const initialsOf = (name?: string) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "V";

export default function Sidebar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      navigate("/sign-in", { replace: true });
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-full w-64 flex-col border-r border-line bg-paper px-4 py-7 xl:flex">
      <Link to="/dashboard" aria-label="Veyro dashboard" className="mb-10 px-3">
        <Logo className="h-6" />
      </Link>

      <p className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
        Menu
      </p>

      <nav className="flex-1 space-y-0.5">
        {navigation.map(({ name, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-ink text-paper"
                  : "text-slate-600 hover:bg-slate-100 hover:text-ink dark:text-slate-400 dark:hover:bg-slate-900"
              }`
            }
          >
            <Icon size={17} strokeWidth={1.75} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-line pt-5">
        <NavLink
          to="/settings"
          aria-label="Open profile settings"
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line font-mono text-xs font-medium">
            {initialsOf(user?.fullName)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {user?.fullName ?? "Account"}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {user?.email ?? ""}
            </span>
          </span>
        </NavLink>

        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink dark:hover:bg-slate-900"
        >
          <LogOut size={16} strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
}
