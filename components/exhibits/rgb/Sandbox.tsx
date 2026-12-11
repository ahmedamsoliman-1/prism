"use client";

import { useState } from "react";
import { Beat, P, Panel } from "@/components/exhibits/blocks";
import { BitGrid } from "@/components/kit/BitGrid";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { Swatch } from "@/components/kit/Swatch";
import {
  contrastRatioRgb,
  hexToRgb,
  relativeLuminance,
  rgbToHsl,
  rgbToHex,
} from "@/lib/math/color";
import { useRgbStore } from "./store";

const WHITE = { r: 255, g: 255, b: 255 };
const BLACK = { r: 0, g: 0, b: 0 };

const CHANNEL_OPTIONS = [
  { value: "0", label: "R" },
  { value: "1", label: "G" },
  { value: "2", label: "B" },
] as const;

const CHANNEL_KEYS = ["r", "g", "b"] as const;

export function Sandbox() {
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const ch = useRgbStore((s) => s.ch);
  const set = useRgbStore((s) => s.set);
  const setChannel = useRgbStore((s) => s.setChannel);
  const setColor = useRgbStore((s) => s.setColor);
  const randomize = useRgbStore((s) => s.randomize);
  const reset = useRgbStore((s) => s.reset);

  const [draft, setDraft] = useState<string | null>(null);

  const channel = (ch === 0 || ch === 1 || ch === 2 ? ch : 0) as 0 | 1 | 2;
  const values = [r, g, b];
  const value = values[channel] ?? 0;
  const accent = ["var(--rgb-r)", "var(--rgb-g)", "var(--rgb-b)"][channel];

  const color = { r, g, b };
  const hex = rgbToHex(color);
  const hsl = rgbToHsl(color);
  const draftInvalid = draft !== null && hexToRgb(draft) === null;

  const commitHex = () => {
    if (draft === null) return;
    const parsed = hexToRgb(draft);
    if (parsed) setColor(parsed);
    setDraft(null);
  };

  return (
    <Beat id="sandbox" n="09" name="Sandbox" title="Free play.">
      <P>
        Nothing told, everything available. Reset when lost — then break it
        again.
      </P>

      <Panel className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost" onClick={randomize}>
                Random
              </button>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Reset
              </button>
            </div>
            <input
              type="text"
              className="kit-hex-input"
              value={draft ?? hex.toUpperCase()}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitHex}
              onKeyDown={(event) => {
                if (event.key === "Enter") commitHex();
              }}
              aria-label="Hex colour"
              spellCheck={false}
              data-invalid={draftInvalid}
              placeholder="#FF7700"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Slider
              label="Red"
              value={r}
              onChange={(next) => setChannel(0, next)}
              accent="var(--rgb-r)"
            />
            <Slider
              label="Green"
              value={g}
              onChange={(next) => setChannel(1, next)}
              accent="var(--rgb-g)"
            />
            <Slider
              label="Blue"
              value={b}
              onChange={(next) => setChannel(2, next)}
              accent="var(--rgb-b)"
            />
          </div>

          <div className="flex flex-col gap-3">
            <Segmented
              label="Bits channel"
              value={String(channel)}
              options={CHANNEL_OPTIONS}
              onChange={(next) => set("ch", Number(next))}
            />
            <BitGrid
              value={value}
              onChange={(next) => setChannel(channel, next)}
              label={`${CHANNEL_KEYS[channel]} channel bits`}
              accent={accent}
            />
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <Swatch
            color={hex}
            label={hex.toUpperCase()}
            sublabel={`hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`}
          />
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 font-mono text-xs">
            <dt className="text-faint uppercase tracking-[0.12em]">hex</dt>
            <dd className="m-0 text-ink">{hex.toUpperCase()}</dd>
            <dt className="text-faint uppercase tracking-[0.12em]">rgb</dt>
            <dd className="m-0 text-ink">
              rgb({r}, {g}, {b})
            </dd>
            <dt className="text-faint uppercase tracking-[0.12em]">Y</dt>
            <dd className="m-0 text-ink">
              {relativeLuminance(color).toFixed(3)}
            </dd>
            <dt className="text-faint uppercase tracking-[0.12em]">vs white</dt>
            <dd className="m-0 text-ink">
              {contrastRatioRgb(color, WHITE).toFixed(2)}:1
            </dd>
            <dt className="text-faint uppercase tracking-[0.12em]">vs black</dt>
            <dd className="m-0 text-ink">
              {contrastRatioRgb(color, BLACK).toFixed(2)}:1
            </dd>
          </dl>
        </div>
      </Panel>
    </Beat>
  );
}
