"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  bitsForRate,
  falsePositiveRate,
  fillRatio,
  fromItems,
  has,
  hashIndices,
  optimalHashes,
  setBits,
  type Bloom,
} from "@/lib/math/bloom";
import { BloomStoreProvider, BloomUrlSync, bloomStoreFromScene, useBloom } from "./store";

function itemsFrom(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function BitArray({ filter }: { filter: Bloom }) {
  const columns = filter.size <= 64 ? 16 : 32;
  return (
    <div>
      <div
        role="img"
        aria-label={`Bloom filter: ${setBits(filter)} of ${filter.size} bits set`}
        className="grid gap-1 rounded-xl border border-line bg-bg p-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {filter.bits.map((bit, index) => (
          <span
            key={index}
            title={`bit ${index} = ${bit}`}
            className={
              bit
                ? "aspect-square rounded-[3px] bg-[var(--a1)]"
                : "aspect-square rounded-[3px] bg-[rgba(255,255,255,0.05)]"
            }
          />
        ))}
      </div>
      <Readout>
        {setBits(filter)} / {filter.size} bits set · {Math.round(fillRatio(filter) * 100)}% full
      </Readout>
    </div>
  );
}

function Curve({ size, hashes, inserted }: { size: number; hashes: number; inserted: number }) {
  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const left = 44;
    const right = width - 18;
    const top = 22;
    const bottom = height - 34;
    const maxN = 120;

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244,114,182,0.95)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let n = 0; n <= maxN; n += 1) {
      const rate = Math.min(1, falsePositiveRate(n, size, hashes));
      const x = left + (n / maxN) * (right - left);
      const y = bottom - rate * (bottom - top);
      if (n === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const currentRate = Math.min(1, falsePositiveRate(inserted, size, hashes));
    const x = left + (Math.min(inserted, maxN) / maxN) * (right - left);
    const y = bottom - currentRate * (bottom - top);
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.textAlign = "left";
    ctx.fillText("100%", left - 36, top + 4);
    ctx.fillText("0", left - 12, bottom + 4);
    ctx.fillText("items inserted", left, height - 10);
    ctx.textAlign = "right";
    ctx.fillText(`${inserted} items`, right, 14);
    ctx.fillText(`${(currentRate * 100).toFixed(2)}%`, right, height - 10);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel={`False-positive rate curve for ${size} bits and ${hashes} hashes; currently ${(falsePositiveRate(inserted, size, hashes) * 100).toFixed(2)} percent at ${inserted} items.`}
      description={`With ${size} bits and ${hashes} hashes, ${inserted} inserted items give a false-positive rate of ${(falsePositiveRate(inserted, size, hashes) * 100).toFixed(2)}%.`}
    />
  );
}

function ColdOpen() {
  const items = useBloom((s) => s.items);
  const query = useBloom((s) => s.query);
  const set = useBloom((s) => s.set);
  const list = itemsFrom(items);
  const filter = fromItems(list, 64, 3);
  const present = has(filter, query);

  return (
    <Beat id="cold-open" n="01" name="Cold open" title="Probably present is useful.">
      <P>
        A Bloom filter holds no items, only bits. Ask it about something you
        inserted and it says yes. Ask about something absent and it usually
        says no — but sometimes it lies in the other direction.
      </P>
      <Panel className="flex flex-col gap-6">
        <BitArray filter={filter} />
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-1 flex-col gap-1.5">
            <span className="mono-label">query</span>
            <input
              className="kit-hex-input w-full"
              value={query}
              onChange={(event) => set("query", event.target.value)}
              aria-label="Bloom query"
              spellCheck={false}
            />
          </label>
          <span
            className={`chip ${present ? "text-[var(--a1)]" : "text-faint"}`}
            aria-live="polite"
          >
            {present ? "probably present" : "definitely absent"}
          </span>
        </div>
        <Readout>
          inserted: {list.join(", ") || "nothing"} · {setBits(filter)} bits set
        </Readout>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const size = useBloom((s) => s.size);
  const hashes = useBloom((s) => s.hashes);
  const items = useBloom((s) => s.items);
  const query = useBloom((s) => s.query);
  const list = itemsFrom(items);
  const filter = fromItems(list, size, hashes);
  const indices = hashIndices(query, size, hashes);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Insert sets bits; query checks them.">
      <P>
        Each item sets <Num>{hashes}</Num> bits. A query is present only if all
        of its bits are already on. The filter cannot tell whose bits they are,
        which is where the uncertainty enters.
      </P>
      <Panel className="flex flex-col gap-6">
        <BitArray filter={filter} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="query bits" value={indices.join(", ")} note="positions checked" />
          <Stat label="all set?" value={has(filter, query) ? "yes" : "no"} note={has(filter, query) ? "probably present" : "definitely absent"} accent />
          <Stat label="items" value={list.length} note="inserted" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const size = useBloom((s) => s.size);
  const hashes = useBloom((s) => s.hashes);
  const items = useBloom((s) => s.items);
  const set = useBloom((s) => s.set);
  const list = itemsFrom(items);
  const filter = fromItems(list, size, hashes);
  const rate = falsePositiveRate(list.length, size, hashes);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Trade bits for certainty.">
      <P>
        More bits lower the false-positive rate. More hashes help until the
        array is saturated; the optimum is about <Num>m/n · ln 2</Num>.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Bits" value={size} min={16} max={256} onChange={(next) => set("size", next)} accent="var(--a1)" />
          <Slider label="Hashes" value={hashes} min={1} max={6} onChange={(next) => set("hashes", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="bits set" value={setBits(filter)} note={`of ${size}`} />
          <Stat label="fill" value={`${(fillRatio(filter) * 100).toFixed(1)}%`} note="saturation" />
          <Stat label="false positives" value={`${(rate * 100).toFixed(2)}%`} note="theoretical" accent />
          <Stat label="optimal k" value={optimalHashes(size, Math.max(1, list.length))} note="for this load" />
        </StatGrid>
        <Readout>
          {list.length} items · {size} bits · {hashes} hashes · target bits for 1% at this load:{" "}
          {bitsForRate(Math.max(1, list.length), 0.01)}
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useBloom((s) => s.step);
  const set = useBloom((s) => s.set);
  const size = useBloom((s) => s.size);
  const hashes = useBloom((s) => s.hashes);
  const items = useBloom((s) => s.items);
  const n = itemsFrom(items).length;
  const rate = falsePositiveRate(n, size, hashes);

  const steps = [
    {
      parts: [
        { tex: "P(\\text{false positive})", name: "p" },
        { tex: "=" },
        { tex: "\\left(1-e^{-kn/m}\\right)^k", name: "formula" },
      ],
      note: "n items, m bits, k hashes.",
    },
    {
      parts: [
        { tex: "k^{*}", name: "k" },
        { tex: "=" },
        { tex: "\\frac{m}{n}\\ln 2", name: "opt" },
      ],
      note: "The best number of hashes for a given load.",
    },
    {
      parts: [
        { tex: "m", name: "m" },
        { tex: "=" },
        { tex: "-\\frac{n\\ln p}{(\\ln 2)^2}", name: "bits" },
      ],
      note: "Bits needed for a target false-positive rate p.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="The false-positive rate is a formula.">
      <P>
        With your numbers, the model predicts <Num>{(rate * 100).toFixed(2)}%</Num>.
        The formula assumes independent, uniform hashes — a real implementation
        has to earn that assumption.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Bloom formulas"
          describeStep={(index) => ["False positive", "Optimal k", "Bits"] [index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const size = useBloom((s) => s.size);
  const hashes = useBloom((s) => s.hashes);
  const items = useBloom((s) => s.items);
  const set = useBloom((s) => s.set);
  const list = itemsFrom(items);
  const inserted = list.length;
  const rate = falsePositiveRate(inserted, size, hashes);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Saturation is the whole trade.">
      <P>
        As the array fills, every query has more chances to hit a stray bit.
        The curve rises slowly at first, then steeply. The filter is a memory
        budget with a probability attached.
      </P>
      <Panel className="flex flex-col gap-6">
        <Curve size={size} hashes={hashes} inserted={inserted} />
        <Slider
          label="Inserted items"
          value={inserted}
          min={0}
          max={120}
          onChange={(next) => {
            const values = Array.from({ length: next }, (_, i) => `item-${i}`);
            set("items", values.join(","));
          }}
          accent="var(--a1)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="inserted" value={inserted} />
          <Stat label="false positives" value={`${(rate * 100).toFixed(2)}%`} accent />
          <Stat label="fill" value={`${(fillRatio(fromItems(list, size, hashes)) * 100).toFixed(1)}%`} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="No deletion, no enumeration.">
      <P>
        Clearing a bit for one item would break other items that share it. A
        basic Bloom filter cannot delete, cannot list its members, and cannot
        tell you which bits belong to whom.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="false negative" value="never" note="for inserted items" />
          <Stat label="false positive" value="by design" note="the trade" accent />
          <Stat label="delete" value="not safely" note="use a counting filter" />
        </StatGrid>
        <Readout>
          Counting Bloom filters replace bits with counters so deletion is
          possible. Cuckoo filters support deletion and often use less space.
          Neither turns a probabilistic set into a normal one.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Never use a Bloom filter for authorization or anything where a false
        positive is a security failure. Use it to avoid expensive lookups, then
        confirm a positive against the real store. Size it from the false-positive
        target and the expected item count, and monitor the fill.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const size = useBloom((s) => s.size);
  const hashes = useBloom((s) => s.hashes);
  const items = useBloom((s) => s.items);
  const query = useBloom((s) => s.query);
  const set = useBloom((s) => s.set);
  const reset = useBloom((s) => s.reset);
  const [draft, setDraft] = useState("");
  const list = itemsFrom(items);
  const filter = fromItems(list, size, hashes);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Insert words and query others. Watch the bit array fill and the false
        positive rate move. Reset when you want a clean filter.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-1 flex-col gap-1.5">
            <span className="mono-label">add a word</span>
            <input
              className="kit-hex-input w-full"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && draft.trim()) {
                  set("items", [...list, draft.trim()].join(","));
                  setDraft("");
                }
              }}
              aria-label="Word to insert"
              spellCheck={false}
            />
          </label>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!draft.trim()) return;
              set("items", [...list, draft.trim()].join(","));
              setDraft("");
            }}
          >
            Insert
          </button>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Bits" value={size} min={16} max={256} onChange={(next) => set("size", next)} accent="var(--a1)" />
          <Slider label="Hashes" value={hashes} min={1} max={6} onChange={(next) => set("hashes", next)} accent="var(--a2)" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-1 flex-col gap-1.5">
            <span className="mono-label">query</span>
            <input
              className="kit-hex-input w-full"
              value={query}
              onChange={(event) => set("query", event.target.value)}
              aria-label="Sandbox query"
              spellCheck={false}
            />
          </label>
          <span className={`chip ${has(filter, query) ? "text-[var(--a1)]" : "text-faint"}`} aria-live="polite">
            {has(filter, query) ? "probably present" : "definitely absent"}
          </span>
        </div>
        <BitArray filter={filter} />
        <Readout>
          {list.length} items · {(falsePositiveRate(list.length, size, hashes) * 100).toFixed(2)}% predicted false positives
        </Readout>
      </Panel>
    </Beat>
  );
}

export function BloomExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => bloomStoreFromScene(scene));
  return (
    <BloomStoreProvider store={store}>
      <BloomUrlSync />
      <ExhibitShell slug="bloom">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="bloom" />
      </ExhibitShell>
    </BloomStoreProvider>
  );
}
