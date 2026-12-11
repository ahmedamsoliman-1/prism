import Link from "next/link";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-10 py-14 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <Wordmark />
          <p className="max-w-xs text-sm leading-6 text-muted">
            Interactive exhibits that make hidden math visible. You leave able
            to re-derive it on a napkin.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link
              href="/about"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors hover:text-muted"
            >
              About
            </Link>
            <Link
              href="/rgb"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors hover:text-muted"
            >
              The Spectrum
            </Link>
            <Link
              href="/rsa"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors hover:text-muted"
            >
              The Lock
            </Link>
          </nav>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <p className="mono-label">No accounts · No tracking · No backend</p>
          <p className="mono-label">© {year} Prism</p>
          <p className="mono-label">Built with Next.js 15 + Tailwind v4</p>
        </div>
      </div>
    </footer>
  );
}
