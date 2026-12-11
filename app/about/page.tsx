import type { Metadata } from "next";
import Link from "next/link";
import { Num, P } from "@/components/exhibits/blocks";
import { notes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "About",
  description:
    "What Prism is, why it exists, and the constraints it is built under.",
  alternates: { canonical: "/about" },
};

const NOTHING = [
  "No accounts, no backend, no database.",
  "No video, no courses, no progress tracking.",
  "No AI tutor. Tempting; it would eat the whole budget.",
  "No WebGL where Canvas 2D will do.",
];

export default function AboutPage() {
  return (
    <article className="container-page max-w-[52rem] pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">About</p>
      <h1 className="chapter-title mt-4">Small on purpose.</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        Prism is a set of interactive exhibits about the math you already use
        every day. Not a course, not a wiki — a few things taken apart properly.
      </p>

      <div className="mt-14 flex flex-col gap-14">
        <section className="flex flex-col gap-4 border-t border-line pt-10">
          <h2 className="beat-title">Why</h2>
          <P>
            You&rsquo;ve typed <Num>#FF7700</Num> a hundred times and trusted a
            padlock you have never opened. Using isn&rsquo;t understanding.
            Prism picks a concept, puts it under your hands, and stays with it
            until the mechanism is obvious — ideally until you could re-derive
            it on a napkin.
          </P>
          <P>
            Every exhibit follows the same beat rhythm: a hook, a toy you
            can drag, the mechanism, the equations, the reveal, the ways it
            fails, a sandbox, and an exit. The skeleton is fixed; only the
            light changes.
          </P>
        </section>

        <section className="flex flex-col gap-4 border-t border-line pt-10">
          <h2 className="beat-title">How it&rsquo;s built</h2>
          <P>
            Static-first, with no server to trust. The math lives in pure
            functions with tests; every number on screen is computed, never
            typed. The address bar is the state store, so any scene is a link
            you can send someone.
          </P>
          <ul className="grid max-w-[38rem] grid-cols-2 gap-x-8 gap-y-2 font-mono text-[13px] text-muted">
            <li>Next.js 15 · App Router</li>
            <li>React 19 · TypeScript</li>
            <li>Tailwind v4 · CSS tokens</li>
            <li>Canvas 2D</li>
            <li>KaTeX</li>
            <li>Zustand · URL sync</li>
            <li>Motion</li>
            <li>Vitest · Playwright</li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 border-t border-line pt-10">
          <h2 className="beat-title">What it isn&rsquo;t</h2>
          <P>Naming these protects the project more than any feature list.</P>
          <ul className="flex flex-col gap-2.5">
            {NOTHING.map((line) => (
              <li
                key={line}
                className="flex items-baseline gap-3 text-[15px] leading-7 text-muted"
              >
                <span aria-hidden="true" className="text-faint">
                  —
                </span>
                {line}
              </li>
            ))}
          </ul>
        </section>

        {notes.length > 0 ? (
          <section className="flex flex-col gap-4 border-t border-line pt-10">
            <h2 className="beat-title">Side notes</h2>
            <P>Short derivations for the parts the exhibits compress.</P>
            <ul className="flex flex-col gap-3">
              {notes.map((note) => (
                <li key={note.slug}>
                  <Link
                    href={`/notes/${note.slug}`}
                    className="group flex items-baseline justify-between gap-6 rounded-xl border border-line bg-panel px-4 py-3 transition-colors hover:border-line-strong"
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[15px] text-ink">{note.title}</span>
                      <span className="text-sm text-muted">{note.summary}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-faint transition-transform duration-200 group-hover:translate-x-0.5">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="flex flex-col gap-5 border-t border-line pt-10">
          <h2 className="beat-title">Start somewhere</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/float" className="btn btn-primary">
              The Gap
            </Link>
            <Link href="/rgb" className="btn btn-ghost">
              The Spectrum
            </Link>
            <Link href="/rsa" className="btn btn-ghost">
              The Lock
            </Link>
            <Link href="/exhibits" className="btn btn-ghost">
              All exhibits
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
