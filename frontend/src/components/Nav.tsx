import { Link, useLocation } from "react-router-dom";

export default function Nav() {
  const location = useLocation();

  return (
    <header className="border-b border-console-border bg-console-bg/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="relative w-7 h-7 flex items-center justify-center">
            <span className="absolute inset-0 border border-signal-cyan/50 rotate-45 group-hover:rotate-[55deg] transition-transform duration-500" />
            <span className="w-1.5 h-1.5 rounded-full bg-signal-cyan shadow-glow" />
          </span>
          <span className="font-display font-semibold tracking-tight text-slate-100 text-lg">
            UNMASK<span className="text-signal-cyan">AI</span>
          </span>
        </Link>
        <nav className="mono-tag flex items-center gap-6 text-console-muted">
          <Link
            to="/"
            className={location.pathname === "/" ? "text-signal-cyan" : "hover:text-slate-300 transition-colors"}
          >
            Home
          </Link>
          <a
            href="/api/docs"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-300 transition-colors"
          >
            API Docs
          </a>
        </nav>
      </div>
    </header>
  );
}
