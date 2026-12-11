import type { Exhibit } from "@/lib/exhibits";
import { ChannelsMark, ClockMark } from "./ExhibitMark";

/**
 * Landing card for one exhibit. In-build exhibits are articles, not links —
 * the registry guarantees no href exists until the chapter ships.
 */
export function ExhibitCard({ exhibit }: { exhibit: Exhibit }) {
  return (
    <article
      className={`accent-${exhibit.accent} relative flex flex-col overflow-hidden rounded-2xl border border-line bg-panel`}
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
        <span className="chip absolute right-4 top-4">
          <span className="chip-dot" aria-hidden="true" />
          In build
        </span>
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
          <span className="mono-label">{exhibit.ships}</span>
        </div>
      </div>
    </article>
  );
}
