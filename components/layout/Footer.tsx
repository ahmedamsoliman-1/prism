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
