"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import { joinClasses } from "@/lib/utils";

export interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Live unit formatting, e.g. v => `${v}°`. */
  format?: (value: number) => string;
  /** Accent for the range and thumb border (one per channel, locally). */
  accent?: string;
  className?: string;
}

/**
 * A labelled numeric control. Radix supplies the keyboard model
 * (arrows, home/end, page up/down) and ARIA wiring.
 */
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 255,
  step = 1,
  format,
  accent,
  className,
}: SliderProps) {
  const display = format ? format(value) : String(value);

  return (
    <div className={joinClasses("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="mono-label">{label}</span>
        <span className="font-mono text-sm tabular-nums text-ink">
          {display}
        </span>
      </div>
      <SliderPrimitive.Root
        className="kit-slider"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) => {
          const first = next[0];
          if (first !== undefined) onChange(first);
        }}
      >
        <SliderPrimitive.Track className="kit-slider-track">
          <SliderPrimitive.Range
            className="kit-slider-range"
            style={accent ? { background: accent } : undefined}
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className="kit-slider-thumb"
          aria-label={label}
          style={accent ? { borderColor: accent } : undefined}
        />
      </SliderPrimitive.Root>
    </div>
  );
}
