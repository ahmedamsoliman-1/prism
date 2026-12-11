"use client";

import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Segmented } from "@/components/kit/Segmented";
import { BitGrid } from "@/components/kit/BitGrid";
import { useRgbStore } from "./store";

const CHANNEL_OPTIONS = [
  { value: "0", label: "R" },
  { value: "1", label: "G" },
  { value: "2", label: "B" },
] as const;

export function Intuition() {
  const ch = useRgbStore((s) => s.ch);
  const r = useRgbStore((s) => s.r);
  const g = useRgbStore((s) => s.g);
  const b = useRgbStore((s) => s.b);
  const set = useRgbStore((s) => s.set);
  const setChannel = useRgbStore((s) => s.setChannel);

  const channel = (ch === 0 || ch === 1 || ch === 2 ? ch : 0) as 0 | 1 | 2;
  const values = [r, g, b];
  const value = values[channel] ?? 0;
  const accent = ["var(--rgb-r)", "var(--rgb-g)", "var(--rgb-b)"][channel];

  return (
    <Beat
      id="intuition"
      n="02"
      name="Intuition"
      title="One channel is eight switches."
    >
      <P>
        Start with a single channel. A byte is eight switches, and each switch
        you turn on doubles everything below it. Flip them and watch the number
        — and the light — move.
      </P>

      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Channel"
            value={String(channel)}
            options={CHANNEL_OPTIONS}
            onChange={(next) => set("ch", Number(next))}
          />
          <span className="font-mono text-sm tabular-nums text-faint">
            channel {channel === 0 ? "red" : channel === 1 ? "green" : "blue"}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <BitGrid
            value={value}
            onChange={(next) =>
              setChannel(
                channel,
                next,
              )
            }
            label={
              channel === 0
                ? "Red channel bits"
                : channel === 1
                  ? "Green channel bits"
                  : "Blue channel bits"
            }
            accent={accent}
          />

          <div className="flex items-center gap-4">
            <div
              className="h-24 w-24 shrink-0 rounded-2xl border border-line-strong"
              style={{
                background: `rgb(${
                  channel === 0 ? value : 0
                }, ${channel === 1 ? value : 0}, ${channel === 2 ? value : 0})`,
                boxShadow:
                  value > 0
                    ? `0 0 ${Math.round((value / 255) * 40)}px ${accent}`
                    : undefined,
              }}
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <span className="font-mono text-3xl tabular-nums text-ink">
                {value}
              </span>
              <span className="mono-label">of 255</span>
            </div>
          </div>
        </div>
      </Panel>

      <Note>
        <Num>255</Num> isn&rsquo;t a magic number — it&rsquo;s{" "}
        <Num>11111111</Num>. Eight ones: one byte. Each switch you turn on is
        worth the sum of everything below it.
      </Note>
    </Beat>
  );
}
