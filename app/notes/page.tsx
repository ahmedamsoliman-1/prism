import type { Metadata } from "next";
import Link from "next/link";
import { notes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Short derivations that back up the exhibits: the parts the chapters compress.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <article className="container-page max-w-[56rem] pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">Notes</p>
      <h1 className="chapter-title mt-4 max-w-[18ch]">Where the proof lives.</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        Exhibits compress. These are the longer derivations behind a beat —
        linked from the chapter, readable on their own.
      </p>

      <ul className="mt-12 flex list-none flex-col gap-3 p-0">
        {notes.map((note) => (
          <li key={note.slug}>
            <Link
              href={`/notes/${note.slug}`}
              className="group flex flex-col gap-2 rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-line-strong sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="flex flex-col gap-1">
                <span className="mono-label">{note.kicker}</span>
                <span className="text-lg text-ink">{note.title}</span>
                <span className="max-w-[60ch] text-sm leading-6 text-muted">
                  {note.summary}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 font-mono text-xs text-faint transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
