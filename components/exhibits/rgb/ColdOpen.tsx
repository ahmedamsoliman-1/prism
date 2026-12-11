"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Beat, Num, P } from "@/components/exhibits/blocks";
import { rgbToHex } from "@/lib/math/color";
import { useRgbStore } from "./store";

const CHANNELS = [
  { label: "R", color: "var(--rgb-r)" },
  { label: "G", color: "var(--rgb-g)" },
  { label: "B", color: "var(--rgb-b)" },
] as const;

export function ColdOpen() {
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion();

  const open = pinned || hovered;
  const hex = rgbToHex({ r, g, b });
  const values = [r, g, b];

  return (
    <Beat
      id="cold-open"
      n="01"
      name="Cold open"
      title="This is a number. Three numbers, actually."
    >
      <P>
        You have typed <Num>{hex}</Num> a hundred times. It sits in your CSS
        like a secret code. It isn&rsquo;t one.
      </P>

      <div className="rounded-2xl border border-line bg-panel px-6 py-10 sm:px-12">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setPinned((value) => !value)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          className="mx-auto flex w-full max-w-xl flex-col items-center gap-8"
        >
          <span
            className={`font-mono text-[clamp(2.5rem,9vw,4.5rem)] tracking-tight text-ink transition-opacity duration-200 ${
              open ? "opacity-60" : "opacity-100"
            }`}
          >
            {hex}
          </span>

          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                key="split"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: 10 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex w-full flex-col gap-3"
              >
                {CHANNELS.map((channel, index) => {
                  const value = values[index] ?? 0;
                  return (
                    <div key={channel.label} className="flex items-center gap-3">
                      <span className="mono-label w-3">{channel.label}</span>
                      <div className="h-6 flex-1 overflow-hidden rounded-[3px] bg-[rgba(255,255,255,0.05)]">
                        <motion.div
                          className="h-full"
                          style={{ background: channel.color }}
                          initial={reduced ? false : { width: 0 }}
                          animate={{ width: `${(value / 255) * 100}%` }}
                          transition={{
                            duration: 0.35,
                            delay: index * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      </div>
                      <span className="w-10 text-right font-mono text-sm tabular-nums text-ink">
                        {value}
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <span className="mono-label" aria-hidden="true">
            {open ? "One string · three bytes" : "Hover or tap to split"}
          </span>
        </button>
      </div>

      <P>
        One hex string; three bytes wearing one coat: red, green, blue, each{" "}
        <Num>0–255</Num>. The rest of this page is what your screen does with
        them.
      </P>
    </Beat>
  );
}
