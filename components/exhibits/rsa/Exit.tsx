import Link from "next/link";
import { Beat, P } from "@/components/exhibits/blocks";

const TAKEAWAYS = [
  "Modular arithmetic is a clock.",
  "Multiplication on that clock is a one-way street.",
  "Security is the absence of a fast reverse.",
];

export function Exit() {
  return (
    <Beat id="exit" n="09" name="Exit" title="Three lines to remember.">
      <ol className="m-0 flex max-w-[60ch] list-none flex-col gap-4 p-0">
        {TAKEAWAYS.map((line, index) => (
          <li key={line} className="flex items-baseline gap-4">
            <span className="mono-label">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-lg leading-7 text-ink">{line}</span>
          </li>
        ))}
      </ol>

      <div className="mt-2 max-w-xl">
        <Link
          href="/rgb"
          className="group flex items-center justify-between gap-6 rounded-2xl border border-line bg-panel p-6 transition-colors duration-200 hover:border-line-strong"
        >
          <span className="flex flex-col gap-1">
            <span className="mono-label">Next exhibit</span>
            <span className="text-lg text-ink">The Spectrum — RGB</span>
            <span className="text-sm text-muted">
              Three bytes, additive light, and the gamma curve.
            </span>
          </span>
          <span className="flex items-center gap-3">
            <span className="chip">
              <span
                className="chip-dot"
                aria-hidden="true"
                style={{ background: "var(--rgb-g)" }}
              />
              Live
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="text-faint transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path
                d="M3 8h10m0 0-4-4m4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </Link>
      </div>

      <P>Or head back to the landing page and pick your next detour.</P>
    </Beat>
  );
}
