"use client";

import { useState } from "react";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Slider } from "@/components/kit/Slider";
import { Swatch } from "@/components/kit/Swatch";
import { rgbToHex } from "@/lib/math/color";
import { formatInt } from "@/lib/utils";
import { useRgbStore } from "./store";

export function Mechanism() {
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const setChannel = useRgbStore((s) => s.setChannel);
  const [copied, setCopied] = useState(false);

  const hex = rgbToHex({ r, g, b });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable; the URL bar is right there.
    }
  };

  return (
    <Beat
      id="mechanism"
      n="03"
      name="Mechanism"
      title="Three channels, stacked."
    >
      <P>
        Now all three at once. Each slider is one byte; add them and light
        appears. <Num>256 × 256 × 256 = {formatInt(256 ** 3)}</Num> colours in
        one hex string.
      </P>

      <Panel className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="flex flex-col justify-center gap-6">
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
          <button type="button" className="btn btn-ghost self-start" onClick={copyLink}>
            {copied ? "Copied — send the exact colour" : "Copy link to this colour"}
          </button>
        </div>

        <Swatch color={hex} label={hex.toUpperCase()} sublabel={`rgb(${r}, ${g}, ${b})`} />
      </Panel>

      <Note>
        Every slider writes to the address bar. Refresh restores the scene;
        the copied link sends someone this exact colour. Nothing is stored
        anywhere — the URL is the state.
      </Note>
    </Beat>
  );
}
