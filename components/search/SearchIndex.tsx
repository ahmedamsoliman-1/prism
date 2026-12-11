"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExhibitCard } from "@/components/landing/ExhibitCard";
import { liveExhibits } from "@/lib/exhibits";
import { notes } from "@/lib/notes";

function haystack(parts: readonly string[]): string {
  return parts.join(" ").toLowerCase();
}

export function SearchIndex({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const q = query.trim().toLowerCase();

  const exhibitHits = useMemo(() => {
    if (!q) return liveExhibits;
    return liveExhibits.filter((exhibit) =>
      haystack([
        exhibit.title,
        exhibit.kicker,
        exhibit.series,
        exhibit.summary,
        exhibit.description,
        exhibit.lead,
        exhibit.meta,
      ]).includes(q),
    );
  }, [q]);

  const noteHits = useMemo(() => {
    if (!q) return notes;
    return notes.filter((note) =>
      haystack([note.title, note.kicker, note.summary]).includes(q),
    );
  }, [q]);

  const total = exhibitHits.length + noteHits.length;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <label htmlFor="prism-search" className="mono-label">
          Search exhibits and notes
        </label>
        <input
          id="prism-search"
          className="kit-hex-input h-12 w-full max-w-2xl text-base"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="float, entropy, RSA, gamma…"
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
        <p aria-live="polite" className="font-mono text-[11px] text-faint">
          {q
            ? `${total} result${total === 1 ? "" : "s"} for “${query.trim()}”`
            : `${liveExhibits.length} exhibits and ${notes.length} notes`}
        </p>
      </div>

      {exhibitHits.length > 0 ? (
        <section aria-labelledby="search-exhibits" className="flex flex-col gap-5">
          <h2 id="search-exhibits" className="beat-title">
            Exhibits
          </h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {exhibitHits.map((exhibit) => (
              <ExhibitCard key={exhibit.slug} exhibit={exhibit} compact />
            ))}
          </div>
        </section>
      ) : null}

      {noteHits.length > 0 ? (
        <section aria-labelledby="search-notes" className="flex flex-col gap-5">
          <h2 id="search-notes" className="beat-title">
            Notes
          </h2>
          <ul className="flex list-none flex-col gap-3 p-0">
            {noteHits.map((note) => (
              <li key={note.slug}>
                <Link
                  href={`/notes/${note.slug}`}
                  className="group flex flex-col gap-1 rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-line-strong"
                >
                  <span className="mono-label">{note.kicker}</span>
                  <span className="text-lg text-ink">{note.title}</span>
                  <span className="max-w-[60ch] text-sm leading-6 text-muted">
                    {note.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {total === 0 ? (
        <div className="rounded-2xl border border-line bg-panel p-8">
          <p className="text-lg text-ink">Nothing matched.</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Try a broader word, or{" "}
            <Link href="/exhibits" className="underline decoration-line-strong underline-offset-4">
              browse the index
            </Link>
            .
          </p>
        </div>
      ) : null}
    </div>
  );
}
