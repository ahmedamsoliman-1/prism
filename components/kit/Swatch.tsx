import { joinClasses } from "@/lib/utils";

export interface SwatchProps {
  /** Any CSS colour string. */
  color: string;
  /** Large readout under the swatch, e.g. "#ff7700". */
  label?: string;
  /** Secondary readout, e.g. "rgb(255, 119, 0)". */
  sublabel?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const HEIGHTS = {
  sm: "h-10",
  md: "h-24",
  lg: "h-40 sm:h-48",
} as const;

/** A colour display with its own readouts. No interaction, no glow. */
export function Swatch({
  color,
  label,
  sublabel,
  size = "lg",
  className,
}: SwatchProps) {
  return (
    <div
      className={joinClasses(
        "overflow-hidden rounded-2xl border border-line-strong bg-inset",
        className,
      )}
    >
      <div className={HEIGHTS[size]} style={{ background: color }} />
      {label || sublabel ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-3">
          {label ? (
            <span className="font-mono text-sm text-ink">{label}</span>
          ) : null}
          {sublabel ? (
            <span className="font-mono text-xs text-faint">{sublabel}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
