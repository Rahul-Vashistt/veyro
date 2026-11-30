import { Link } from "react-router-dom";
import Logo from "../../components/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo className="h-5" />
          <p className="mt-4 text-sm text-slate-500">
            © {new Date().getFullYear()} Veyro. Built by Rahul Vashist.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-600 dark:text-slate-400">
          <a href="#features" className="transition-colors hover:text-ink">Features</a>
          <a href="#how-it-works" className="transition-colors hover:text-ink">How it works</a>
          <Link to="/sign-in" className="transition-colors hover:text-ink">Sign in</Link>
          <Link to="/sign-up" className="transition-colors hover:text-ink">Get started</Link>
          <a
            href="https://github.com/Rahul-Vashistt/veyro"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-ink"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
