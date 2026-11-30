import { Link } from "react-router-dom";
import Logo from "../../components/Logo";
import ThemeToggle from "../../components/ThemeToggle";
import useAuthStore from "../../store/useAuth";

export default function Header() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" aria-label="Veyro home">
          <Logo className="h-6" />
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-slate-600 dark:text-slate-400 md:flex">
          <a href="#features" className="transition-colors hover:text-ink">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-ink">
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-85"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/sign-in"
                className="hidden rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-ink dark:text-slate-300 sm:block"
              >
                Sign in
              </Link>
              <Link
                to="/sign-up"
                className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-85"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
