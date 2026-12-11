import type { ReactNode } from "react";
import { joinClasses } from "@/lib/utils";

/** A labelled numeric cell. Every exhibit's mechanism beat uses it. */
export function Stat({
  label,
  value,
  note,
  accent,
  className,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div className={joinClasses("bg-bg p-4 sm:p-5", className)}>
      <dt className="mono-label">{label}</dt>
      <dd
        className="mt-1.5 font-mono text-2xl tabular-nums text-ink"
        style={accent ? { color: "var(--a1)" } : undefined}
      >
        {value}
      </dd>
      {note ? (
        <dd className="m-0 mt-1 block font-mono text-[10px] text-faint">
          {note}
        </dd>
      ) : null}
    </div>
  );
}

/** A bordered grid of stats with hairline gaps. */
export function StatGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <dl
      className={joinClasses(
        "grid gap-px overflow-hidden rounded-xl border border-line bg-line",
        className,
      )}
    >
      {children}
    </dl>
  );
}

/** A compact mono readout line: "c = 88 · 88 ∈ [0, 3127)". */
export function Readout({
  children,
  live = true,
  className,
}: {
  children: ReactNode;
  live?: boolean;
  className?: string;
}) {
  return (
    <p
      aria-live={live ? "polite" : undefined}
      className={joinClasses(
        "font-mono text-[11px] leading-5 text-faint",
        className,
      )}
    >
      {children}
    </p>
  );
}
