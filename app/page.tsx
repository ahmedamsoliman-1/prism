import Link from "next/link";
import {
  exhibitsBySeries,
  liveExhibits,
  seriesOrder,
} from "@/lib/exhibits";
import { ExhibitCard } from "@/components/landing/ExhibitCard";
import { HeroVisual } from "@/components/landing/HeroVisual";

const heroStats = [
  `${liveExhibits.length} exhibits live`,
  "8–20 minutes each",
  "No sign-up",
];

const featured = liveExhibits.slice(0, 4);

const principles = [
  {
    n: "01",
    title: "Show, then tell",
    body: "Every exhibit opens with something you can drag, before a single equation appears.",
  },
  {
    n: "02",
    title: "Nothing typed twice",
    body: "Every number on screen is computed by a tested function. If the prose says 11, the maths said 11.",
  },
  {
    n: "03",
    title: "Light is the subject",
    body: "A near-black canvas, one accent per exhibit, glow only where you can touch something.",
  },
];

export default function LandingPage() {
  return (
    <>
      {/* ------------------------------------------------ hero */}
      <section className="relative">
        <div className="container-page grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:pb-28">
          <div className="flex flex-col items-start gap-7">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block size-1.5 rounded-full bg-[var(--rsa-a)]"
              />
              <p className="eyebrow">Interactive math exhibits</p>
            </div>

            <h1 className="display">
              See why
              <br />
              <span
                style={{
                  background:
                    "linear-gradient(100deg, var(--rsa-a) 0%, var(--rsa-b) 55%, #f472b6 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                it works.
              </span>
            </h1>

            <p className="max-w-[36rem] text-lg leading-8 text-muted">
              Prism takes the things you use every day — a float that will not
              add up, the emoji in your message, the padlock in your browser
              bar, the hex code in your CSS — and lets you take them apart with
              your hands. Not what they are.{" "}
              <span className="text-ink">Why they work.</span>
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link className="btn btn-primary" href="/exhibits">
                Browse the exhibits
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3v10m0 0 4-4m-4 4-4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <a className="btn btn-ghost" href="#exhibits">
                Start here
              </a>
            </div>

            <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2">
              {heroStats.map((stat, i) => (
                <li key={stat} className="flex items-center gap-3">
                  {i > 0 && (
                    <span aria-hidden="true" className="text-faint">
                      ·
                    </span>
                  )}
                  <span className="mono-label">{stat}</span>
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* ------------------------------------------------ exhibits */}
      <section id="exhibits" className="container-page scroll-mt-20 pb-24 sm:pb-32">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
          <div className="max-w-xl space-y-4">
            <p className="eyebrow">Exhibits</p>
            <h2 className="section-title">Start here.</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            Same skeleton, different light. One long page each, finished in a
            sitting — no prerequisites between them.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {featured.map((exhibit) => (
            <ExhibitCard key={exhibit.slug} exhibit={exhibit} />
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mono-label mr-1">Series</span>
            {seriesOrder.map((series) => {
              const count = exhibitsBySeries(series).length;
              return (
                <Link
                  key={series}
                  href={`/exhibits?series=${encodeURIComponent(series)}`}
                  className="chip transition-colors hover:border-line-strong hover:text-ink"
                >
                  {series}
                  <span className="text-faint">{count}</span>
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-lg text-sm leading-6 text-muted">
              Six series, {liveExhibits.length} chapters: bytes, secrets,
              evidence, signals, structure and chance. Pick by curiosity, not
              prerequisites.
            </p>
            <Link className="btn btn-ghost" href="/exhibits">
              All {liveExhibits.length} exhibits
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ method */}
      <section id="method" className="container-page scroll-mt-20 pb-24 sm:pb-32">
        <div className="max-w-2xl space-y-4">
          <p className="eyebrow">Method</p>
          <h2 className="section-title">Small on purpose.</h2>
          <p className="text-base leading-7 text-muted">
            No backend, no accounts, no video. A static page, a canvas, and
            arithmetic that has to be provably right. The constraints are the
            product.
          </p>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {principles.map((p) => (
            <div key={p.n} className="bg-bg p-6 sm:p-7">
              <span className="font-mono text-xs text-faint">{p.n}</span>
              <h3 className="mt-4 text-[1.0625rem] font-medium tracking-[-0.01em] text-ink">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">{p.body}</p>
            </div>
          ))}

          {/* URL-state cell */}
          <div className="flex flex-col gap-5 bg-bg p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="mono-label">URL state</span>
              <span className="mono-label">Shareable</span>
            </div>
            <div className="space-y-2.5 overflow-x-auto font-mono text-[12.5px] leading-6 whitespace-nowrap">
              <p>
                <span className="text-faint">/rgb</span>
                <span className="text-muted">?r=</span>
                <span style={{ color: "var(--rgb-r)" }}>255</span>
                <span className="text-muted">{"&g="}</span>
                <span style={{ color: "var(--rgb-g)" }}>119</span>
                <span className="text-muted">{"&b="}</span>
                <span style={{ color: "var(--rgb-b)" }}>0</span>
              </p>
              <p>
                <span className="text-faint">/rsa</span>
                <span className="text-muted">?p=</span>
                <span style={{ color: "var(--rsa-a)" }}>61</span>
                <span className="text-muted">{"&q="}</span>
                <span style={{ color: "var(--rsa-a)" }}>53</span>
                <span className="text-muted">{"&e="}</span>
                <span style={{ color: "var(--rsa-b)" }}>17</span>
                <span className="text-muted">{"&msg="}</span>
                <span className="text-ink">1</span>
              </p>
            </div>
            <p className="text-sm leading-6 text-muted">
              Refresh restores the scene. Copy the link and you send someone
              the exact moment you&rsquo;re looking at.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
