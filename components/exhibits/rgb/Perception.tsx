"use client";

import { useState } from "react";
import { Reorder, motion, useReducedMotion } from "motion/react";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Equation } from "@/components/kit/Equation";
import {
  hexToRgb,
  relativeLuminance,
  rgbToHex,
  sortByLuminance,
} from "@/lib/math/color";
import { RGB_PALETTE } from "./params";
import { useRgbStore } from "./store";

const BLACK = { r: 0, g: 0, b: 0 };

const WEIGHTS = [
  { tex: "Y \\;=\\;" },
  { tex: "0.2126\\,R", name: "r" },
  { tex: "\\;+\\;" },
  { tex: "0.7152\\,G", name: "g" },
  { tex: "\\;+\\;" },
  { tex: "0.0722\\,B", name: "b" },
] as const;

/** Indices of the palette, brightest first. */
const SORTED_ORDER = sortByLuminance(
  RGB_PALETTE.map((hex) => hexToRgb(hex) ?? BLACK),
).map((rgb) => {
  const hex = rgbToHex(rgb);
  return RGB_PALETTE.findIndex((candidate) => candidate === hex);
});

export function Perception() {
  const ord = useRgbStore((s) => s.ord);
  const set = useRgbStore((s) => s.set);
  const [revealed, setRevealed] = useState(false);
  const reduced = useReducedMotion();

  const order = ord.split("").map(Number);
  const isSorted = ord === SORTED_ORDER.join("");

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const [moved] = next.splice(from, 1);
    if (moved === undefined) return;
    next.splice(to, 0, moved);
    set("ord", next.join(""));
  };

  const formulaSort = () => {
    set("ord", SORTED_ORDER.join(""));
    setRevealed(true);
  };

  const shuffle = () => {
    set("ord", "012345");
    setRevealed(false);
  };

  return (
    <Beat
      id="perception"
      n="07"
      name="Perception"
      title="Your eye is not a light meter."
    >
      <P>
        Two colours can hold the same byte value and read as completely
        different brightness. Sort the palette by how bright each one looks —
        drag, or use the arrows — then let the formula try.
      </P>

      <Panel className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="mono-label">
              {revealed ? "sorted by luminance" : "your order"}
            </span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost" onClick={shuffle}>
                Shuffle
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={formulaSort}
              >
                {isSorted && revealed ? "The formula agrees" : "Let the formula decide"}
              </button>
            </div>
          </div>

          <Reorder.Group
            axis="y"
            values={order}
            onReorder={(next) => set("ord", next.join(""))}
            className="m-0 flex list-none flex-col gap-2 p-0"
          >
            {order.map((paletteIndex, position) => {
              const hex = RGB_PALETTE[paletteIndex] ?? "#000000";
              const rgb = hexToRgb(hex) ?? BLACK;
              const luminance = relativeLuminance(rgb);
              return (
                <Reorder.Item
                  key={paletteIndex}
                  value={paletteIndex}
                  className="kit-chip select-none"
                  whileDrag={{ scale: 1.02 }}
                >
                  <span
                    aria-hidden="true"
                    className="h-9 w-9 shrink-0 rounded-md border border-line-strong"
                    style={{ background: hex }}
                  />
                  <span className="font-mono text-sm text-ink">
                    {hex.toUpperCase()}
                  </span>
                  <span
                    aria-live={revealed ? "polite" : undefined}
                    className="ml-auto font-mono text-xs text-faint"
                  >
                    {revealed ? `Y ${luminance.toFixed(3)}` : "Y —·—"}
                  </span>
                  <span className="flex gap-1">
                    <button
                      type="button"
                      className="kit-step-btn"
                      style={{ width: "1.75rem", height: "1.75rem" }}
                      aria-label={`Move ${hex} up`}
                      disabled={position === 0}
                      onClick={() => move(position, position - 1)}
                    >
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3 10l5-5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="kit-step-btn"
                      style={{ width: "1.75rem", height: "1.75rem" }}
                      aria-label={`Move ${hex} down`}
                      disabled={position === order.length - 1}
                      onClick={() => move(position, position + 1)}
                    >
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </span>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </div>

        <div className="flex flex-col justify-center gap-5">
          <Equation parts={WEIGHTS} ariaLabel="Y = 0.2126 R + 0.7152 G + 0.0722 B" />
          <p className="max-w-[48ch] text-sm leading-6 text-muted">
            Relative luminance is a weighted sum of the three channels after
            the gamma curve. Green gets{" "}
            <Num>{(0.7152 / 0.0722).toFixed(1)}×</Num> the weight of blue —
            which is why <Num>#00FF00</Num> and <Num>#0000FF</Num> feel like
            different universes at the same byte value.
          </p>
          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: revealed ? 1 : 0.55 }}
            className="font-mono text-[11px] text-faint"
            aria-live="polite"
          >
            {revealed
              ? "Y values shown — compare with your hand order."
              : "Values hidden while you sort by eye."}
          </motion.p>
        </div>
      </Panel>

      <Note>
        <Num>#00FF00</Num> is roughly{" "}
        <Num>{(0.7152 / 0.0722).toFixed(0)}×</Num> brighter than{" "}
        <Num>#0000FF</Num> at the same value. Your eye is a green-weighted
        instrument; the formula just writes it down.
      </Note>
    </Beat>
  );
}
