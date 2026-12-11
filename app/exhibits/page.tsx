import type { Metadata } from "next";
import Link from "next/link";
import { ExhibitCard } from "@/components/landing/ExhibitCard";
import {
  exhibitsBySeries,
  liveExhibits,
  seriesOrder,
  type ExhibitSeries,
} from "@/lib/exhibits";

export const metadata: Metadata = {
  title: "Exhibits",
  description:
    "Every Prism exhibit, grouped by series: bytes, secrets, evidence, signals, structure and chance.",
  alternates: { canonical: "/exhibits" },
};

function isSeries(value: string | undefined): value is ExhibitSeries {
  return seriesOrder.includes(value as ExhibitSeries);
}

export default async function ExhibitsPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string | string[] }>;
}) {
  const scene = await searchParams;
  const raw = Array.isArray(scene.series) ? scene.series[0] : scene.series;
  const active = isSeries(raw) ? raw : null;
  const list = active ? exhibitsBySeries(active) : liveExhibits;

  return (
    <article className="container-page pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">Index</p>
      <h1 className="chapter-title mt-4 max-w-[16ch]">Every exhibit.</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        {liveExhibits.length} standalone chapters across six series. Flat URLs,
        no prerequisites, each one finished in a sitting. Filter by the kind of
        idea you want to take apart.
      </p>

      <nav aria-label="Filter by series" className="mt-10 flex flex-wrap gap-2">
        <Link
          href="/exhibits"
          className="chip transition-colors hover:border-line-strong hover:text-ink"
          aria-current={active === null ? "page" : undefined}
          data-active={active === null}
        >
          All
          <span className="text-faint">{liveExhibits.length}</span>
        </Link>
        {seriesOrder.map((series) => (
          <Link
            key={series}
            href={`/exhibits?series=${encodeURIComponent(series)}`}
            className="chip transition-colors hover:border-line-strong hover:text-ink"
            aria-current={active === series ? "page" : undefined}
            data-active={active === series}
          >
            {series}
            <span className="text-faint">
              {exhibitsBySeries(series).length}
            </span>
          </Link>
        ))}
      </nav>

      <h2 className="sr-only">All exhibits</h2>
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((exhibit) => (
          <ExhibitCard key={exhibit.slug} exhibit={exhibit} compact />
        ))}
      </div>

      {active ? (
        <p className="mt-10 text-sm leading-6 text-muted" aria-live="polite">
          Showing {list.length} {active} {list.length === 1 ? "exhibit" : "exhibits"}.
        </p>
      ) : null}
    </article>
  );
}
