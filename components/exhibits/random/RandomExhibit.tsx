"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  chiSquareUniform,
  histogram,
  lattice,
  lcg,
  mulberry32,
  seedFromString,
  take,
  xorshift32,
  type Rng,
} from "@/lib/math/random";
import { RandomStoreProvider, RandomUrlSync, randomStoreFromScene, useRandom } from "./store";

function makeRng(generator: string, seed: number): Rng {
  if (generator === "xorshift32") return xorshift32(seed);
  if (generator === "lcg") return lcg(seed);
  return mulberry32(seed);
}

function LatticeScene({ seed, generator, count }: { seed: number; generator: string; count: number }) {
  const points = lattice(seed, count, generator as "mulberry32" | "xorshift32" | "lcg");

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const side = Math.min(width, height) - 36;
    const left = (width - side) / 2;
    const top = (height - side) / 2;

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.strokeRect(left, top, side, side);
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(138,144,162,0.85)";
    ctx.fillText("0", left, top + side + 14);
    ctx.fillText("1", left + side - 4, top + side + 14);
    ctx.save();
    ctx.translate(left - 10, top + side);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("1", 0, 0);
    ctx.restore();

    for (const point of points) {
      ctx.fillStyle =
        generator === "lcg"
          ? "rgba(251,191,36,0.55)"
          : "rgba(192,132,252,0.65)";
      ctx.beginPath();
      ctx.arc(left + point.x * side, top + (1 - point.y) * side, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(232,234,240,0.9)";
    ctx.textAlign = "right";
    ctx.fillText(`${generator} · seed ${seed} · ${count} points`, width - 8, 16);
    ctx.textAlign = "left";
  };

  return (
    <Stage
      draw={draw}
      aspect={1.2}
      ariaLabel={`Pairs of successive values from ${generator} with seed ${seed}, plotted as points.`}
      description={`${count} pairs from ${generator} seeded with ${seed}.`}
    />
  );
}

function HistogramScene({
  seed,
  generator,
  count,
  bins,
}: {
  seed: number;
  generator: string;
  count: number;
  bins: number;
}) {
  const values = take(makeRng(generator, seed), count);
  const counts = histogram(values, bins);
  const max = Math.max(1, ...counts);

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const left = 30;
    const right = width - 16;
    const top = 20;
    const bottom = height - 30;
    const barWidth = (right - left) / counts.length;

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    counts.forEach((value, index) => {
      const barHeight = (value / max) * (bottom - top);
      ctx.fillStyle = index % 2 === 0 ? "rgba(192,132,252,0.75)" : "rgba(251,191,36,0.55)";
      ctx.fillRect(left + index * barWidth + 1, bottom - barHeight, Math.max(2, barWidth - 2), barHeight);
    });

    ctx.fillStyle = "rgba(138,144,162,0.85)";
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("0", left, bottom + 14);
    ctx.fillText("1", right - 4, bottom + 14);
    ctx.textAlign = "right";
    ctx.fillText(`${count} values`, right, 14);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel={`A histogram of ${count} values from ${generator}, in ${bins} bins.`}
      description={`${count} values from ${generator} seeded with ${seed}, bucketed into ${bins} bins.`}
    />
  );
}

function ColdOpen() {
  const [showSecond, setShowSecond] = useState(false);
  const first = take(mulberry32(1234), 5);
  const second = take(mulberry32(1234), 5);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="The seed is the whole story.">
      <P>
        A pseudo-random generator is a recipe. Given the same seed, it produces
        exactly the same sequence — every time, on every machine.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="rounded-xl border border-line bg-bg p-4">
          <p className="mono-label mb-2">seed 1234</p>
          <p className="font-mono text-sm leading-7 text-ink">
            {first.map((value) => value.toFixed(6)).join("  ")}
          </p>
        </div>
        {showSecond ? (
          <div className="rounded-xl border border-line bg-bg p-4">
            <p className="mono-label mb-2">seed 1234, again</p>
            <p className="font-mono text-sm leading-7 text-[var(--a1)]">
              {second.map((value) => value.toFixed(6)).join("  ")}
            </p>
          </div>
        ) : null}
        <button type="button" className="btn btn-primary self-start" onClick={() => setShowSecond(true)}>
          Run it again
        </button>
        <Readout>
          {showSecond ? "identical — randomness is a process, not a property" : "press the button to repeat the recipe"}
        </Readout>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const seed = useRandom((s) => s.seed);
  const gen = useRandom((s) => s.gen);
  const count = useRandom((s) => s.count);
  const bins = useRandom((s) => s.bins);
  const set = useRandom((s) => s.set);
  const values = take(makeRng(gen, seed), count);
  const chi = chiSquareUniform(values, bins);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Uniform is a shape, not a promise.">
      <P>
        The values should fill the square evenly. A weak generator can look fine
        in one dimension and reveal structure when you plot successive pairs.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Generator"
            value={gen}
            options={[
              { value: "mulberry32", label: "Mulberry32" },
              { value: "xorshift32", label: "Xorshift32" },
              { value: "lcg", label: "LCG" },
            ]}
            onChange={(next) => set("gen", next)}
          />
          <span className="mono-label">{count} values</span>
        </div>
        <HistogramScene seed={seed} generator={gen} count={count} bins={bins} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a1)" />
          <Slider label="Count" value={count} min={10} max={2000} onChange={(next) => set("count", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="chi-square" value={chi.toFixed(1)} note="lower is more uniform" />
          <Stat label="bins" value={bins} />
          <Stat label="expected per bin" value={(count / bins).toFixed(1)} accent />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const seed = useRandom((s) => s.seed);
  const gen = useRandom((s) => s.gen);
  const count = useRandom((s) => s.count);
  const set = useRandom((s) => s.set);
  const values = take(makeRng(gen, seed), 8);
  const fromString = seedFromString("prism");

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="A state, a function, a new state.">
      <P>
        Every PRNG is a recurrence: a finite state, a deterministic update, and
        a mapping to [0, 1). The state is hidden; the seed chooses where it
        starts.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Generator"
            value={gen}
            options={[
              { value: "mulberry32", label: "Mulberry32" },
              { value: "xorshift32", label: "Xorshift32" },
              { value: "lcg", label: "LCG" },
            ]}
            onChange={(next) => set("gen", next)}
          />
          <span className="mono-label">seed {seed}</span>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {values.map((value, index) => (
            <div key={index} className="bg-bg p-3">
              <p className="mono-label">x[{index}]</p>
              <p className="mt-1 font-mono text-sm text-ink">{value.toFixed(6)}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a1)" />
          <Slider label="Sequence length" value={count} min={10} max={2000} onChange={(next) => set("count", next)} accent="var(--a2)" />
        </div>
        <Readout>
          {gen === "lcg"
            ? "state ← (a · state + c) mod m"
            : gen === "xorshift32"
              ? "state ← state XOR (state << 13); state XOR (state >>> 17); state XOR (state << 5)"
              : "state ← (state + 0x6D2B79F5); mix with shifts and multiplies"}{" "}
          · &ldquo;prism&rdquo; hashes to {fromString}
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useRandom((s) => s.step);
  const set = useRandom((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "s_{n+1}", name: "next" },
        { tex: "=" },
        { tex: "f(s_n)", name: "f" },
        { tex: "\\bmod m" },
      ],
      note: "A deterministic recurrence on a finite state.",
    },
    {
      parts: [
        { tex: "u_n", name: "u" },
        { tex: "=" },
        { tex: "\\frac{s_n}{m}", name: "scale" },
      ],
      note: "Map the state into [0, 1).",
    },
    {
      parts: [
        { tex: "\\text{period}", name: "p" },
        { tex: "\\le" },
        { tex: "m", name: "m" },
      ],
      note: "A finite state must eventually repeat.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Deterministic, finite, periodic.">
      <P>
        No PRNG can be truly random: it has finite state, so its sequence must
        repeat eventually. The question is how long the period is and how hard
        the output is to predict.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="PRNG properties"
          describeStep={(index) => ["Recurrence", "Scaling", "Period"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const seed = useRandom((s) => s.seed);
  const gen = useRandom((s) => s.gen);
  const count = useRandom((s) => s.count);
  const set = useRandom((s) => s.set);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Plot pairs and the lattice appears.">
      <P>
        Take successive values as x and y. A good generator fills the square. A
        weak one falls onto lines — the structure was always there, hidden by
        looking at one number at a time.
      </P>
      <Panel className="flex flex-col gap-6">
        <Segmented
          label="Generator"
          value={gen}
          options={[
            { value: "mulberry32", label: "Mulberry32" },
            { value: "xorshift32", label: "Xorshift32" },
            { value: "lcg", label: "LCG" },
          ]}
          onChange={(next) => set("gen", next)}
        />
        <LatticeScene seed={seed} generator={gen} count={Math.min(count, 600)} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a1)" />
          <Slider label="Points" value={count} min={10} max={2000} onChange={(next) => set("count", next)} accent="var(--a2)" />
        </div>
      </Panel>
      <Note>
        LCGs are especially easy to spot in a lattice. That does not make them
        useless — they are fine for a game or a simulation — but it does mean
        “looks uniform” is not a security property.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Statistical is not cryptographic.">
      <P>
        A PRNG can pass every histogram test and still be fully predictable.
        Once an attacker knows the state, every future value follows.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="game / sim" value="PRNG is fine" note="deterministic" />
          <Stat label="password reset" value="CSPRNG" note="unpredictable" accent />
          <Stat label="seeded sim" value="repeatable" note="a feature, not a bug" />
        </StatGrid>
        <Readout>
          Use the platform CSPRNG (<Num>crypto.getRandomValues</Num>) for tokens,
          keys, salts and nonces. Use a seeded PRNG when you need reproducibility.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        <Num>Math.random()</Num> is not a cryptographic random source. Never use
        it for passwords, session tokens, keys or nonces. Never expose the seed,
        and never roll your own crypto PRNG.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const seed = useRandom((s) => s.seed);
  const gen = useRandom((s) => s.gen);
  const count = useRandom((s) => s.count);
  const bins = useRandom((s) => s.bins);
  const set = useRandom((s) => s.set);
  const reset = useRandom((s) => s.reset);
  const values = take(makeRng(gen, seed), count);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Change the seed and generator. Watch the histogram stay plausible while
        the lattice tells a different story.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Generator"
            value={gen}
            options={[
              { value: "mulberry32", label: "Mulberry32" },
              { value: "xorshift32", label: "Xorshift32" },
              { value: "lcg", label: "LCG" },
            ]}
            onChange={(next) => set("gen", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <HistogramScene seed={seed} generator={gen} count={count} bins={bins} />
          <LatticeScene seed={seed} generator={gen} count={Math.min(count, 500)} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a1)" />
          <Slider label="Count" value={count} min={10} max={2000} onChange={(next) => set("count", next)} accent="var(--a2)" />
          <Slider label="Bins" value={bins} min={4} max={40} onChange={(next) => set("bins", next)} accent="var(--a1)" />
        </div>
        <Readout>
          {count} values · chi-square {chiSquareUniform(values, bins).toFixed(1)} · seed {seed} · {gen}
        </Readout>
      </Panel>
    </Beat>
  );
}

export function RandomExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => randomStoreFromScene(scene));
  return (
    <RandomStoreProvider store={store}>
      <RandomUrlSync />
      <ExhibitShell slug="random">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="random" />
      </ExhibitShell>
    </RandomStoreProvider>
  );
}
