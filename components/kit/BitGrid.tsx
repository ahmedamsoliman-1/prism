"use client";

import type { CSSProperties } from "react";
import { clampByte } from "@/lib/math/color";
import { joinClasses } from "@/lib/utils";

export interface BitGridProps {
  value: number;
  onChange: (value: number) => void;
  /** Accessible name, e.g. "Red channel bits". */
  label: string;
  /** Accent for lit bits. */
  accent?: string;
  /** Show the binary / hex / decimal readout under the switches. */
  showViews?: boolean;
  className?: string;
}

/**
 * Eight switches ↔ one byte. The same number in all three views, live.
 * Every bit is a real button, so it is keyboard-operable by default.
 */
export function BitGrid({
  value,
  onChange,
  label,
  accent,
  showViews = true,
  className,
}: BitGridProps) {
  const byte = clampByte(value);
  const bits = byte.toString(2).padStart(8, "0");

  const toggle = (index: number) => {
    const mask = 1 << (7 - index);
    onChange(byte ^ mask);
  };

  return (
    <div className={className}>
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap gap-1.5"
        style={accent ? ({ "--bit-accent": accent } as CSSProperties) : undefined}
      >
        {Array.from(bits).map((bit, index) => (
          <button
            key={index}
            type="button"
            className="kit-bit"
            aria-pressed={bit === "1"}
            aria-label={`Bit ${7 - index} = ${bit} (${bit === "1" ? "on" : "off"})`}
            onClick={() => toggle(index)}
          >
            {bit}
          </button>
        ))}
      </div>

      {showViews ? (
        <dl
          aria-live="polite"
          className={joinClasses(
            "mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-faint",
            "transition-opacity",
          )}
        >
          <div className="flex gap-1.5">
            <dt className="uppercase tracking-[0.12em]">bin</dt>
            <dd className="text-muted">{bits}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="uppercase tracking-[0.12em]">hex</dt>
            <dd className="text-muted">
              0x{byte.toString(16).toUpperCase().padStart(2, "0")}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="uppercase tracking-[0.12em]">dec</dt>
            <dd className="text-muted">{byte}</dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
