import Link from "next/link";
import type { Exhibit } from "@/lib/exhibits";
import { MotifMark } from "./MotifMark";

/**
 * One registry-driven card. Live exhibits link to their page; in-build
 * exhibits stay articles — the registry guarantees no href until ships.
 */
export function ExhibitCard({
  exhibit,
  compact = false,
}: {
  exhibit: Exhibit;
  compact?: boolean;
}) {
  const isLive = exhibit.href !== null && exhibit.status === "live";

  const card = (
    <article
      className={`accent-${exhibit.accent} relative flex h-full flex-col overflow-hidden rounded-2xl border bg-panel transition-colors duration-200 ${
        isLive ? "border-line hover:border-line-strong" : "border-line"
      }`}
    >
      <div
        className={`relative border-b border-line/70 bg-inset ${compact ? "px-4 py-3" : "px-5 py-4"}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 130% at 18% 0%, color-mix(in oklab, var(--a1) 11%, transparent), transparent 62%)",
          }}
        />
        <div className="relative">
          <MotifMark motif={exhibit.motif} />
        </div>
        <span className="chip absolute right-4 top-4">
          <span
            className="chip-dot"
            aria-hidden="true"
            style={{
              background: isLive ? "var(--a1)" : "var(--faint)",
            }}
          />
          {isLive ? "Live" : "In build"}
        </span>
      </div>

      <div className={`flex flex-1 flex-col gap-3 ${compact ? "p-4" : "p-5"}`}>
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs text-faint">{exhibit.index}</span>
          <h3 className="card-title">{exhibit.title}</h3>
          <span className="mono-label ml-auto">{exhibit.kicker}</span>
        </div>
        <p className="max-w-[46ch] text-sm leading-6 text-muted">
          {exhibit.summary}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="mono-label">
            {exhibit.series} · {exhibit.time}
          </span>
          <span className="mono-label flex items-center gap-1.5">
            {exhibit.difficulty === "deep" ? "Deep" : "Starter"}
            {isLive ? (
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                <path
                  d="M3 8h10m0 0-4-4m4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
          </span>
        </div>
      </div>
    </article>
  );

  if (isLive && exhibit.href) {
    return (
      <Link
        href={exhibit.href}
        className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--a1)] focus-visible:outline-offset-4"
      >
        {card}
      </Link>
    );
  }

  return card;
}
