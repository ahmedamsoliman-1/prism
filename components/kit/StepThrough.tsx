"use client";

import { useEffect, useRef, useState } from "react";
import { joinClasses } from "@/lib/utils";

export interface StepThroughProps {
  count: number;
  index: number;
  onChange: (index: number) => void;
  label?: string;
  /** Spoken description of the current step, for the live region. */
  describeStep?: (index: number) => string;
  /** Enables play/pause, advancing every `autoMs` (deliberate playback). */
  autoMs?: number;
  className?: string;
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayPause({ playing }: { playing: boolean }) {
  return playing ? (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <rect x="2" y="1.5" width="3" height="9" rx="0.8" />
      <rect x="7" y="1.5" width="3" height="9" rx="0.8" />
    </svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <path d="M3 1.8v8.4a.6.6 0 0 0 .92.5l6.8-4.2a.6.6 0 0 0 0-1L3.92 1.3A.6.6 0 0 0 3 1.8Z" />
    </svg>
  );
}

/**
 * The "watch it happen" backbone: prev / play / next / scrub, keyboard first.
 * The scrubber is a native range input, so arrows and home/end work.
 */
export function StepThrough({
  count,
  index,
  onChange,
  label = "Steps",
  describeStep,
  autoMs,
  className,
}: StepThroughProps) {
  const [playing, setPlaying] = useState(false);
  const indexRef = useRef(index);
  indexRef.current = index;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!playing || !autoMs) return;
    const timer = window.setInterval(() => {
      const next = indexRef.current + 1;
      if (next >= count) {
        setPlaying(false);
        onChangeRef.current(count - 1);
      } else {
        onChangeRef.current(next);
      }
    }, autoMs);
    return () => window.clearInterval(timer);
  }, [playing, autoMs, count]);

  const atStart = index <= 0;
  const atEnd = index >= count - 1;

  const togglePlay = () => {
    if (!playing && atEnd) onChange(0);
    setPlaying((value) => !value);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={joinClasses("flex flex-wrap items-center gap-2", className)}
    >
      <button
        type="button"
        className="kit-step-btn"
        onClick={() => onChange(index - 1)}
        disabled={atStart}
        aria-label="Previous step"
      >
        <Chevron direction="left" />
      </button>

      {autoMs ? (
        <button
          type="button"
          className="kit-step-btn"
          onClick={togglePlay}
          aria-label={playing ? "Pause playback" : "Play steps"}
        >
          <PlayPause playing={playing} />
        </button>
      ) : null}

      <button
        type="button"
        className="kit-step-btn"
        onClick={() => onChange(index + 1)}
        disabled={atEnd}
        aria-label="Next step"
      >
        <Chevron direction="right" />
      </button>

      <input
        type="range"
        className="kit-scrub"
        min={0}
        max={Math.max(0, count - 1)}
        step={1}
        value={index}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Step position"
        aria-valuetext={`Step ${index + 1} of ${count}`}
      />

      <span className="font-mono text-xs tabular-nums text-faint">
        {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
      </span>

      <span aria-live="polite" className="sr-only">
        {describeStep ? describeStep(index) : `Step ${index + 1} of ${count}`}
      </span>
    </div>
  );
}
