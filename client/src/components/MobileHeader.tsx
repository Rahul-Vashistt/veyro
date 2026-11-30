import { Settings } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";

export default function MobileHeader() {
  return (
    <header className="fixed top-0 z-40 flex h-16 w-full items-center justify-between border-b border-line bg-paper/90 px-5 backdrop-blur-md xl:hidden">
      <Link to="/dashboard" aria-label="Veyro dashboard">
        <Logo className="h-5" />
      </Link>

      <NavLink
        to="/settings"
        aria-label="Settings"
        className={({ isActive }) =>
          isActive ? "text-ink" : "text-slate-500 dark:text-slate-400"
        }
      >
        <Settings size={20} strokeWidth={1.75} />
      </NavLink>
    </header>
  );
}
