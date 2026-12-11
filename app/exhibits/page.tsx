import type { Metadata } from "next";
import Link from "next/link";
import { ExhibitCard } from "@/components/landing/ExhibitCard";
import {
  exhibitsBySeries,
  liveExhibits,
  seriesOrder,
  type ExhibitDifficulty,
  type ExhibitSeries,
} from "@/lib/exhibits";

export const metadata: Metadata = {
  title: "Exhibits",
  description:
    "Every Prism exhibit, grouped by series and filterable by depth and reading time.",
  alternates: { canonical: "/exhibits" },
};

type TimeBand = "short" | "medium" | "long";

function isSeries(value: string | undefined): value is ExhibitSeries {
  return seriesOrder.includes(value as ExhibitSeries);
}

function isLevel(value: string | undefined): value is ExhibitDifficulty {
  return value === "starter" || value === "deep";
}

function isTime(value: string | undefined): value is TimeBand {
  return value === "short" || value === "medium" || value === "long";
}

/** First number in "15–20 min" is the honest lower bound. */
function minutes(exhibit: (typeof liveExhibits)[number]): number {
  return Number.parseInt(exhibit.time, 10) || 10;
}

function inBand(exhibit: (typeof liveExhibits)[number], band: TimeBand): boolean {
  const value = minutes(exhibit);
  if (band === "short") return value <= 12;
  if (band === "medium") return value > 12 && value <= 15;
  return value > 15;
}

function href(parts: {
  series?: ExhibitSeries | null;
  level?: ExhibitDifficulty | null;
  time?: TimeBand | null;
}): string {
  const params = new URLSearchParams();
  if (parts.series) params.set("series", parts.series);
  if (parts.level) params.set("level", parts.level);
  if (parts.time) params.set("time", parts.time);
  const query = params.toString();
  return query ? `/exhibits?${query}` : "/exhibits";
}

const TIME_LABELS: Array<{ value: TimeBand; label: string }> = [
  { value: "short", label: "8–12 min" },
  { value: "medium", label: "13–15 min" },
  { value: "long", label: "16–20 min" },
];

export default async function ExhibitsPage({
  searchParams,
}: {
  searchParams: Promise<{
    series?: string | string[];
    level?: string | string[];
    time?: string | string[];
  }>;
}) {
  const scene = await searchParams;
  const raw = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const seriesValue = raw(scene.series);
  const levelValue = raw(scene.level);
  const timeValue = raw(scene.time);
  const activeSeries = isSeries(seriesValue) ? seriesValue : null;
  const activeLevel = isLevel(levelValue) ? levelValue : null;
  const activeTime = isTime(timeValue) ? timeValue : null;

  const list = liveExhibits.filter((exhibit) => {
    if (activeSeries && exhibit.series !== activeSeries) return false;
    if (activeLevel && exhibit.difficulty !== activeLevel) return false;
    if (activeTime && !inBand(exhibit, activeTime)) return false;
    return true;
  });

  const filtered = activeSeries !== null || activeLevel !== null || activeTime !== null;

  return (
    <article className="container-page pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">Index</p>
      <h1 className="chapter-title mt-4 max-w-[16ch]">Every exhibit.</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        {liveExhibits.length} standalone chapters across six series. Flat URLs,
        no prerequisites, each finished in a sitting. Filter by series, depth or
        the time you have.
      </p>

      <div className="mt-10 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1 w-14">Series</span>
          <Link
            href={href({ level: activeLevel, time: activeTime })}
            className="chip transition-colors hover:border-line-strong hover:text-ink"
            data-active={activeSeries === null}
            aria-current={activeSeries === null ? "page" : undefined}
          >
            All
          </Link>
          {seriesOrder.map((series) => (
            <Link
              key={series}
              href={href({ series, level: activeLevel, time: activeTime })}
              className="chip transition-colors hover:border-line-strong hover:text-ink"
              data-active={activeSeries === series}
              aria-current={activeSeries === series ? "page" : undefined}
            >
              {series}
              <span className="text-faint">{exhibitsBySeries(series).length}</span>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1 w-14">Depth</span>
          <Link
            href={href({ series: activeSeries, time: activeTime })}
            className="chip transition-colors hover:border-line-strong hover:text-ink"
            data-active={activeLevel === null}
            aria-current={activeLevel === null ? "page" : undefined}
          >
            Any
          </Link>
          {(["starter", "deep"] as const).map((level) => (
            <Link
              key={level}
              href={href({ series: activeSeries, level, time: activeTime })}
              className="chip transition-colors hover:border-line-strong hover:text-ink"
              data-active={activeLevel === level}
              aria-current={activeLevel === level ? "page" : undefined}
            >
              {level === "starter" ? "Starter" : "Deep"}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1 w-14">Time</span>
          <Link
            href={href({ series: activeSeries, level: activeLevel })}
            className="chip transition-colors hover:border-line-strong hover:text-ink"
            data-active={activeTime === null}
            aria-current={activeTime === null ? "page" : undefined}
          >
            Any
          </Link>
          {TIME_LABELS.map((band) => (
            <Link
              key={band.value}
              href={href({ series: activeSeries, level: activeLevel, time: band.value })}
              className="chip transition-colors hover:border-line-strong hover:text-ink"
              data-active={activeTime === band.value}
              aria-current={activeTime === band.value ? "page" : undefined}
            >
              {band.label}
            </Link>
          ))}
        </div>
      </div>

      {!filtered ? (
        <section aria-labelledby="paths" className="mt-10 grid gap-4 border-y border-line py-8 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p id="paths" className="eyebrow">Start with bytes</p>
            <p className="text-sm leading-6 text-muted">
              The numbers and encodings under everything else.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/float" className="chip hover:text-ink">The Gap</Link>
              <Link href="/utf8" className="chip hover:text-ink">UTF-8</Link>
              <Link href="/rgb" className="chip hover:text-ink">The Spectrum</Link>
              <Link href="/twos-complement" className="chip hover:text-ink">Two&rsquo;s complement</Link>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="eyebrow">Start with secrets</p>
            <p className="text-sm leading-6 text-muted">
              The one-way street, then the two ways people use it.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/rsa" className="chip hover:text-ink">The Lock</Link>
              <Link href="/exchange" className="chip hover:text-ink">Diffie–Hellman</Link>
              <Link href="/hamming" className="chip hover:text-ink">Hamming</Link>
            </div>
          </div>
        </section>
      ) : null}

      <h2 className="sr-only">Exhibits</h2>
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((exhibit) => (
          <ExhibitCard key={exhibit.slug} exhibit={exhibit} compact />
        ))}
      </div>

      <p className="mt-10 text-sm leading-6 text-muted" aria-live="polite">
        Showing {list.length} of {liveExhibits.length} exhibits
        {activeSeries ? ` in ${activeSeries}` : ""}
        {activeLevel ? ` at ${activeLevel} depth` : ""}
        {activeTime ? ` (${TIME_LABELS.find((band) => band.value === activeTime)?.label})` : ""}.
      </p>
    </article>
  );
}
