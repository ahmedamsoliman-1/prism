"use client";

import Link from "next/link";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Segmented } from "@/components/kit/Segmented";
import {
  ramp,
  relativeLuminance,
  rgbToHex,
} from "@/lib/math/color";
import { joinClasses } from "@/lib/utils";
import { useRgbStore } from "./store";

const BLACK = { r: 0, g: 0, b: 0 };
const WHITE = { r: 255, g: 255, b: 255 };
const STOPS = 13;
const MID = Math.floor(STOPS / 2);

export function HowItFails() {
  const mode = useRgbStore((s) => s.mode);
  const set = useRgbStore((s) => s.set);

  const srgbRamp = ramp(BLACK, WHITE, STOPS, "srgb");
  const linearRamp = ramp(BLACK, WHITE, STOPS, "linear");
  const srgbMid = srgbRamp[MID]!;
  const linearMid = linearRamp[MID]!;

  return (
    <Beat
      id="how-it-fails"
      n="06"
      name="How it fails"
      title="The curve your screen hides."
    >
      <P>
        Slide from black to white. Halfway, your intuition says{" "}
        <Num>#808080</Num>. Your screen disagrees — and CSS agrees with your
        screen, not with you.
      </P>

      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="mono-label">The same fade, two spaces</span>
          <Segmented
            label="Blending space"
            value={mode}
            options={[
              { value: "srgb", label: "sRGB (CSS default)" },
              { value: "linear", label: "Linear light" },
            ]}
            onChange={(next) => set("mode", next)}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {(
            [
              {
                name: "sRGB blend",
                hint: "what a legacy CSS gradient does",
                stops: srgbRamp,
                mid: srgbMid,
                active: mode === "srgb",
              },
              {
                name: "Linear blend",
                hint: "the physically even ramp",
                stops: linearRamp,
                mid: linearMid,
                active: mode === "linear",
              },
            ] as const
          ).map((strip) => (
            <div key={strip.name} className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={joinClasses(
                    "font-mono text-xs",
                    strip.active ? "text-ink" : "text-faint",
                  )}
                >
                  {strip.name}
                </span>
                <span className="mono-label">{strip.hint}</span>
              </div>
              <div
                className={joinClasses(
                  "flex h-16 overflow-hidden rounded-lg border transition-all duration-200",
                  strip.active
                    ? "border-line-strong opacity-100"
                    : "border-line opacity-50",
                )}
                aria-hidden="true"
              >
                {strip.stops.map((stop, index) => (
                  <div
                    key={index}
                    className="flex-1"
                    style={{ background: rgbToHex(stop) }}
                  />
                ))}
              </div>
              <div className="flex items-baseline justify-between gap-3 font-mono text-[11px]">
                <span className="text-faint">
                  midpoint{" "}
                  <span
                    className={strip.active ? "text-ink" : "text-muted"}
                  >
                    {rgbToHex(strip.mid)}
                  </span>
                </span>
                <span className="text-faint">
                  light{" "}
                  <span className={strip.active ? "text-ink" : "text-muted"}>
                    {Math.round(relativeLuminance(strip.mid) * 100)}%
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div aria-live="polite" className="text-sm leading-6 text-muted">
          {mode === "srgb" ? (
            <>
              CSS blends in sRGB by default. The middle of the ramp is{" "}
              <Num>#808080</Num>, but it carries only{" "}
              <Num>{Math.round(relativeLuminance(srgbMid) * 100)}%</Num> of the
              light — so fades look darker and muddier in the middle than you
              meant.
            </>
          ) : (
            <>
              Blend in linear light and the middle of the ramp is{" "}
              <Num>#bcbcbc</Num>, carrying a true <Num>50%</Num> of the light.
              The ramp is even; this is what &ldquo;halfway&rdquo; should look
              like.
            </>
          )}
        </div>
      </Panel>

      <P>
        <Link
          href="/notes/gamma"
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-[var(--rsa-a)]"
        >
          Side note — the transfer function
        </Link>
      </P>

      <Note variant="never" title="Never in production">
        <Num>linear-gradient(#000, #fff)</Num> blends in sRGB. The fix is
        already in CSS: <Num>linear-gradient(in srgb-linear, #000, #fff)</Num>{" "}
        — or <Num>in oklab</Num> when you want perceptual evenness.
      </Note>
    </Beat>
  );
}
