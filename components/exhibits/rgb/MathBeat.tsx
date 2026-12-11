"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { EquationSteps } from "@/components/kit/Equation";
import { StepThrough } from "@/components/kit/StepThrough";
import { byteToBinary, byteToHex, rgbToInt } from "@/lib/math/color";
import { formatInt } from "@/lib/utils";
import { useRgbStore } from "./store";

export function MathBeat() {
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const step = useRgbStore((s) => s.step);
  const set = useRgbStore((s) => s.set);
  const [highlight, setHighlight] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const binR = byteToBinary(r);
  const binG = byteToBinary(g);
  const binB = byteToBinary(b);
  const packed = rgbToInt({ r, g, b });

  const steps = [
    {
      parts: [
        { tex: `\\texttt{${binR}}`, name: "r" },
        { tex: "\\quad" },
        { tex: `\\texttt{${binG}}`, name: "g" },
        { tex: "\\quad" },
        { tex: `\\texttt{${binB}}`, name: "b" },
      ],
      note: "Three bytes, eight bits each.",
    },
    {
      parts: [
        { tex: "\\#" },
        { tex: byteToHex(r).toUpperCase(), name: "r" },
        { tex: byteToHex(g).toUpperCase(), name: "g" },
        { tex: byteToHex(b).toUpperCase(), name: "b" },
      ],
      note: "Two hex digits per byte — hex is binary for people.",
    },
    {
      parts: [
        { tex: `${r}`, name: "r" },
        { tex: "\\cdot 2^{16}" },
        { tex: "\\;+\\;" },
        { tex: `${g}`, name: "g" },
        { tex: "\\cdot 2^{8}" },
        { tex: "\\;+\\;" },
        { tex: `${b}`, name: "b" },
        { tex: `\\;=\\;${formatInt(packed)}` },
      ],
      note: "The packed 24-bit integer your screen stores.",
    },
  ];

  const describeStep = (index: number) =>
    ["Three bytes as binary", "Bytes as hex pairs", "Packed into one integer"][
      index
    ] ?? "Step";

  return (
    <Beat
      id="math"
      n="04"
      name="The math"
      title="The code is just base-16 packing."
    >
      <P>
        Step through your colour three ways — the numbers are yours. Hover any
        term to follow it through the story.
      </P>

      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={3}
          index={step}
          onChange={(next) => set("step", next)}
          label="Representation"
          describeStep={describeStep}
          autoMs={1400}
        />

        <EquationSteps
          steps={steps}
          index={step}
          onChange={(next) => set("step", next)}
          highlight={highlight}
          onHighlight={setHighlight}
        />

        <div aria-hidden="true" className="min-h-[5.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 ? (
              <motion.div
                key="bits"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-2"
              >
                {(
                  [
                    ["R", binR, "var(--rgb-r)"],
                    ["G", binG, "var(--rgb-g)"],
                    ["B", binB, "var(--rgb-b)"],
                  ] as const
                ).map(([label, bits, accent]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="mono-label w-3">{label}</span>
                    <div className="flex gap-1">
                      {Array.from(bits).map((bit, i) => (
                        <span
                          key={i}
                          data-on={bit === "1"}
                          className="kit-bit"
                          style={
                            bit === "1"
                              ? { borderColor: accent, color: "#fff" }
                              : undefined
                          }
                        >
                          {bit}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : step === 1 ? (
              <motion.div
                key="hex"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3"
              >
                <span className="font-mono text-2xl text-faint">#</span>
                {(
                  [
                    [byteToHex(r).toUpperCase(), "R", "var(--rgb-r)"],
                    [byteToHex(g).toUpperCase(), "G", "var(--rgb-g)"],
                    [byteToHex(b).toUpperCase(), "B", "var(--rgb-b)"],
                  ] as const
                ).map(([pair, label, accent], i) => (
                  <div key={label} className="flex items-center gap-3">
                    {i > 0 ? (
                      <span aria-hidden="true" className="text-faint">
                        ·
                      </span>
                    ) : null}
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className="rounded-md border px-3 py-2 font-mono text-xl"
                        style={{ borderColor: accent, color: "var(--text)" }}
                      >
                        {pair}
                      </span>
                      <span className="mono-label">{label}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="packed"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-1"
              >
                <span className="font-mono text-3xl tabular-nums text-ink">
                  {formatInt(packed)}
                </span>
                <span className="mono-label">
                  one integer · 24 bits · <Num>0</Num>–<Num>16,777,215</Num>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Panel>

      <Note>
        Hex is binary for people: two digits per byte, three bytes per colour.
        The hex string is never &ldquo;a code&rdquo; — it is one 24-bit
        integer wearing four digits per channel.
      </Note>
    </Beat>
  );
}
