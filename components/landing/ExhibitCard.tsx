import Link from "next/link";
import type { Exhibit } from "@/lib/exhibits";
import { ChannelsMark, ClockMark } from "./ExhibitMark";

/**
 * Landing card for one exhibit. Live exhibits link to their page; in-build
 * exhibits stay articles — the registry guarantees no href until ships.
 */
export function ExhibitCard({ exhibit }: { exhibit: Exhibit }) {
  const isLive = exhibit.href !== null && exhibit.status === "live";

  const card = (
    <article
      className={`accent-${exhibit.accent} relative flex h-full flex-col overflow-hidden rounded-2xl border bg-panel transition-colors duration-200 ${
        isLive
          ? "border-line hover:border-line-strong"
          : "border-line"
      }`}
    >
      <div className="relative border-b border-line/70 bg-inset px-6 py-5">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 130% at 18% 0%, color-mix(in oklab, var(--a1) 11%, transparent), transparent 62%)",
          }}
        />
        <div className="relative">
          {exhibit.accent === "rsa" ? <ClockMark /> : <ChannelsMark />}
        </div>
        {isLive ? (
          <span
            className="chip absolute right-4 top-4"
            style={{ color: "var(--muted)" }}
          >
            <span
              className="chip-dot"
              aria-hidden="true"
              style={{ background: "var(--rgb-g)" }}
            />
            Live
          </span>
        ) : (
          <span className="chip absolute right-4 top-4">
            <span className="chip-dot" aria-hidden="true" />
            In build
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs text-faint">{exhibit.index}</span>
          <h3 className="card-title">{exhibit.title}</h3>
          <span className="mono-label ml-auto">{exhibit.kicker}</span>
        </div>
        <p className="max-w-[42ch] text-sm leading-6 text-muted">
          {exhibit.summary}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="mono-label">{exhibit.meta}</span>
          <span className="mono-label flex items-center gap-1.5">
            {exhibit.ships}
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
        className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--rsa-a)] focus-visible:outline-offset-4"
        aria-label={`${exhibit.title} — open the exhibit`}
      >
        {card}
      </Link>
    );
  }

  return card;
}
