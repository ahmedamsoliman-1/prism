"use client";

import { useState } from "react";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Segmented } from "@/components/kit/Segmented";
import {
  contrastGrade,
  contrastRatioRgb,
  hexToRgb,
  relativeLuminance,
  rgbToHex,
} from "@/lib/math/color";
import { useRgbStore } from "./store";

const FG_OPTIONS = [
  { value: "000000", label: "Black", name: "black" },
  { value: "808080", label: "Grey #808080", name: "grey" },
  { value: "e8eaf0", label: "Ink #E8EAF0", name: "ink" },
  { value: "ffffff", label: "White", name: "white" },
] as const;

export function RealUse() {
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const fg = useRgbStore((s) => s.fg);
  const set = useRgbStore((s) => s.set);
  const [copied, setCopied] = useState(false);

  const background = { r, g, b };
  const backgroundHex = rgbToHex(background);
  const foregroundRgb = hexToRgb(fg) ?? { r: 0, g: 0, b: 0 };
  const fgHex = rgbToHex(foregroundRgb);

  const lumFg = relativeLuminance(foregroundRgb);
  const lumBg = relativeLuminance(background);
  const lighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);
  const ratio = contrastRatioRgb(foregroundRgb, background);
  const grade = contrastGrade(ratio);

  const aa = ratio >= 4.5;
  const aaa = ratio >= 7;
  const aaLarge = ratio >= 3;

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(
        `color: ${fgHex}; background: ${backgroundHex};`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <Beat
      id="real-use"
      n="08"
      name="Real use"
      title="Contrast is a ratio, not a vibe."
    >
      <P>
        The moment text sits on a colour, brightness becomes law. WCAG
        compares two relative luminances — <Num>4.5:1</Num> passes AA for body
        text, <Num>7:1</Num> passes AAA.
      </P>

      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="mono-label">
            background is your colour · pick the text
          </span>
          <Segmented
            label="Text colour"
            value={fg}
            options={FG_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
            onChange={(next) => set("fg", next)}
          />
        </div>

        <div
          className="rounded-2xl border border-line-strong p-8 transition-colors duration-200"
          style={{ background: backgroundHex, color: fgHex }}
        >
          <p className="max-w-[52ch] text-lg leading-8">
            The quick brown fox jumps over the lazy dog. 0123456789.
          </p>
          <p className="mt-3 max-w-[52ch] text-sm leading-6 opacity-90">
            This sample is rendered in the actual pair — the preview is the
            data.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex flex-col gap-1">
            <span
              aria-live="polite"
              className="font-mono text-4xl tabular-nums text-ink"
            >
              {ratio.toFixed(2)}
            </span>
            <span className="mono-label">contrast ratio</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["AA · body", aa],
                  ["AAA · body", aaa],
                  ["AA · large", aaLarge],
                ] as const
              ).map(([label, pass]) => (
                <span
                  key={label}
                  className="chip"
                  style={
                    pass
                      ? {
                          color: "var(--rgb-g)",
                          borderColor:
                            "color-mix(in oklab, var(--rgb-g) 55%, transparent)",
                        }
                      : undefined
                  }
                >
                  <span className="chip-dot" aria-hidden="true" />
                  {label}: {pass ? "pass" : "fail"}
                </span>
              ))}
              <span className="chip">
                <span className="chip-dot" aria-hidden="true" />
                grade: {grade}
              </span>
            </div>
            <div className="font-mono text-[11px] text-faint">
              Y<sub>fg</sub> {lumFg.toFixed(3)} · Y<sub>bg</sub>{" "}
              {lumBg.toFixed(3)} · {fgHex} on {backgroundHex.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="kit-eq" role="math" aria-label={`(${lighter.toFixed(2)} + 0.05) / (${darker.toFixed(2)} + 0.05) = ${ratio.toFixed(2)}`}>
            <span className="font-mono text-sm text-muted">
              ({lighter.toFixed(2)} + 0.05) / ({darker.toFixed(2)} + 0.05) ={" "}
              <span className="text-ink">{ratio.toFixed(2)}</span>
            </span>
          </span>
          <button type="button" className="btn btn-ghost" onClick={copyCss}>
            {copied ? "Copied" : "Copy CSS"}
          </button>
        </div>
      </Panel>

      <Note variant="warning">
        <Num>4.5</Num> is not a taste threshold — it is the line where body
        text becomes readable for low vision. Your current pair earns{" "}
        <Num>{grade}</Num>; pick grey text on your colour and watch it fail.
      </Note>
    </Beat>
  );
}
