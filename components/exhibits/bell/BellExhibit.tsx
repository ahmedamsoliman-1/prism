"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  diceSum,
  meanOf,
  normalPdf,
  stdDevOf,
} from "@/lib/math/bell";
import { mulberry32 } from "@/lib/math/random";
import { BellStoreProvider, BellUrlSync, bellStoreFromScene, useBell } from "./store";

function sampleSums(dice: number, sides: number, samples: number, seed: number): number[] {
  const rng = mulberry32(seed);
  return Array.from({ length: samples }, () => {
    let total = 0;
    for (let i = 0; i < dice; i += 1) {
      total += 1 + Math.floor(rng() * sides);
    }
    return total;
  });
}

function HistogramScene({
  dice,
  sides,
  mode,
  samples,
  seed,
}: {
  dice: number;
  sides: number;
  mode: string;
  samples: number;
  seed: number;
}) {
  const exact = diceSum(sides, dice);
  const mean = meanOf(exact.probabilities, dice);
  const sigma = stdDevOf(exact.probabilities, dice);
  const sampled = mode === "sample" ? sampleSums(dice, sides, samples, seed) : [];
  const counts = new Map<number, number>();
  for (const value of sampled) counts.set(value, (counts.get(value) ?? 0) + 1);

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const left = 38;
    const right = width - 16;
    const top = 24;
    const bottom = height - 34;
    const min = exact.sums[0] ?? 1;
    const max = exact.sums[exact.sums.length - 1] ?? 6;
    const span = Math.max(1, max - min + 1);
    const barWidth = (right - left) / span;
    const maxProbability = Math.max(...exact.probabilities, 1e-9);

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    exact.probabilities.forEach((probability, index) => {
      const value = min + index;
      const x = left + index * barWidth + 1;
      const heightPx = (probability / maxProbability) * (bottom - top) * 0.85;
      ctx.fillStyle = "rgba(192,132,252,0.32)";
      ctx.fillRect(x, bottom - heightPx, Math.max(2, barWidth - 2), heightPx);

      if (mode === "sample") {
        const observed = (counts.get(value) ?? 0) / samples;
        const observedHeight = (observed / maxProbability) * (bottom - top) * 0.85;
        ctx.fillStyle = "rgba(192,132,252,0.95)";
        ctx.fillRect(x + barWidth * 0.18, bottom - observedHeight, Math.max(2, barWidth * 0.64), observedHeight);
      }
    });

    ctx.strokeStyle = "rgba(251,191,36,0.95)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 300; i += 1) {
      const value = min + (i / 300) * (max - min);
      const density = normalPdf(value, mean, sigma);
      const x = left + ((value - min) / Math.max(1, max - min)) * (right - left);
      const y =
        bottom - (density / normalPdf(mean, mean, sigma)) * (bottom - top) * 0.85;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    for (const value of [min, Math.round((min + max) / 2), max]) {
      ctx.fillText(String(value), left + ((value - min) / Math.max(1, max - min)) * (right - left), bottom + 14);
    }
    ctx.textAlign = "left";
    ctx.fillText("sum", left, height - 8);
    ctx.textAlign = "right";
    ctx.fillText(mode === "sample" ? `${samples} samples` : "exact", right, 16);
    ctx.fillStyle = "rgba(251,191,36,0.95)";
    ctx.fillText("normal", right - 70, 16);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel={`The distribution of the sum of ${dice} ${sides}-sided dice, with its normal approximation.`}
      description={`Mean ${mean.toFixed(2)}, standard deviation ${sigma.toFixed(2)}.`}
    />
  );
}

function ColdOpen() {
  const dice = useBell((s) => s.dice);
  const set = useBell((s) => s.set);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="One die is flat. Two dice are not.">
      <P>
        A fair die is uniform: every face has the same chance. Roll two and the
        sums pile up in the middle. Roll more and the pile becomes the bell you
        see everywhere.
      </P>
      <Panel className="flex flex-col gap-6">
        <HistogramScene dice={Math.min(dice, 1)} sides={6} mode="exact" samples={0} seed={0} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="mono-label">one die</span>
          <button type="button" className="btn btn-primary" onClick={() => set("dice", 2)}>
            add a second die
          </button>
        </div>
        <HistogramScene dice={Math.max(2, dice)} sides={6} mode="exact" samples={0} seed={0} />
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const dice = useBell((s) => s.dice);
  const sides = useBell((s) => s.sides);
  const set = useBell((s) => s.set);
  const distribution = diceSum(sides, dice);
  const mean = meanOf(distribution.probabilities, dice);
  const sigma = stdDevOf(distribution.probabilities, dice);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="More dice, smoother bell.">
      <P>
        The exact distribution of a sum is a convolution of the input. Add dice
        one at a time and the shape stops resembling the flat input.
      </P>
      <Panel className="flex flex-col gap-6">
        <HistogramScene dice={dice} sides={sides} mode="exact" samples={0} seed={0} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Dice" value={dice} min={1} max={12} onChange={(next) => set("dice", next)} accent="var(--a1)" />
          <Slider label="Sides" value={sides} min={2} max={12} onChange={(next) => set("sides", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="mean" value={mean.toFixed(2)} note="n · (s+1)/2" />
          <Stat label="std dev" value={sigma.toFixed(2)} note="√(n · (s²−1)/12)" accent />
          <Stat label="range" value={`${distribution.sums[0]} … ${distribution.sums[distribution.sums.length - 1]}`} note="all possible sums" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const dice = useBell((s) => s.dice);
  const sides = useBell((s) => s.sides);
  const mode = useBell((s) => s.mode);
  const samples = useBell((s) => s.samples);
  const seed = useBell((s) => s.seed);
  const set = useBell((s) => s.set);
  const distribution = diceSum(sides, dice);
  const mean = meanOf(distribution.probabilities, dice);
  const sigma = stdDevOf(distribution.probabilities, dice);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Convolution in a histogram.">
      <P>
        The exact bar heights are probabilities computed by convolving the die
        with itself. The gold curve is the normal with the same mean and spread —
        already close at two dice, closer as the count grows.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Mode"
            value={mode}
            options={[
              { value: "exact", label: "Exact" },
              { value: "sample", label: "Simulate" },
            ]}
            onChange={(next) => set("mode", next)}
          />
          <span className="mono-label">{dice} × d{sides}</span>
        </div>
        <HistogramScene dice={dice} sides={sides} mode={mode} samples={samples} seed={seed} />
        {mode === "sample" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Samples" value={samples} min={100} max={5000} onChange={(next) => set("samples", next)} accent="var(--a1)" />
            <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a2)" />
          </div>
        ) : null}
        <StatGrid className="sm:grid-cols-3">
          <Stat label="mean" value={mean.toFixed(2)} />
          <Stat label="std dev" value={sigma.toFixed(2)} accent />
          <Stat label="bars" value={distribution.probabilities.length} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useBell((s) => s.step);
  const set = useBell((s) => s.set);
  const dice = useBell((s) => s.dice);
  const sides = useBell((s) => s.sides);
  const mean = meanOf(diceSum(sides, dice).probabilities, dice);
  const sigma = stdDevOf(diceSum(sides, dice).probabilities, dice);

  const steps = [
    {
      parts: [
        { tex: "P(S = k)", name: "p" },
        { tex: "=" },
        { tex: "(P_{d} * P_{d} * \\cdots * P_{d})(k)", name: "conv" },
      ],
      note: "The sum distribution is a convolution.",
    },
    {
      parts: [
        { tex: "\\mu", name: "mean" },
        { tex: "=" },
        { tex: "n \\cdot \\frac{s+1}{2}" },
        { tex: "\\quad" },
        { tex: "\\sigma^2", name: "var" },
        { tex: "=" },
        { tex: "n \\cdot \\frac{s^2-1}{12}" },
      ],
      note: `Your dice: mean ${mean.toFixed(1)}, sigma ${sigma.toFixed(1)}.`,
    },
    {
      parts: [
        { tex: "\\frac{S - \\mu}{\\sigma}", name: "z" },
        { tex: "\\xrightarrow{d}" },
        { tex: "N(0,1)", name: "normal" },
      ],
      note: "The standardized sum approaches the standard normal.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Convolve, then standardize.">
      <P>
        The central limit theorem does not say the input is normal. It says the
        standardized sum is, regardless of the input&rsquo;s shape — provided
        the variance is finite.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="CLT"
          describeStep={(index) => ["Convolution", "Mean and variance", "Limit"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const dice = useBell((s) => s.dice);
  const sides = useBell((s) => s.sides);
  const samples = useBell((s) => s.samples);
  const seed = useBell((s) => s.seed);
  const set = useBell((s) => s.set);
  const distribution = diceSum(sides, dice);
  const sigma = stdDevOf(distribution.probabilities, dice);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The input shape is forgotten.">
      <P>
        A die is flat. The sum is triangular, then rounded, then normal. The
        bell is not in the die; it is in the adding.
      </P>
      <Panel className="flex flex-col gap-6">
        <HistogramScene dice={dice} sides={sides} mode="sample" samples={samples} seed={seed} />
        <Slider label="Dice" value={dice} min={1} max={12} onChange={(next) => set("dice", next)} accent="var(--a1)" />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="dice" value={dice} />
          <Stat label="spread" value={sigma.toFixed(2)} note="shrinks per die, grows in total" accent />
          <Stat label="input" value="flat" note="and yet the sum is not" />
        </StatGrid>
      </Panel>
      <Note>
        This is why measurement errors, heights, test scores and noise all look
        normal: they are sums of many small independent effects. It is not a law
        of nature; it is a consequence of adding.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Heavy tails do not converge.">
      <P>
        The theorem needs a finite variance. A distribution with a heavy tail —
        one whose rare values are enormous — can violate the bell or converge to
        a different stable shape.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="finite variance" value="CLT applies" note="the usual case" />
          <Stat label="heavy tail" value="may not" note="Pareto, Cauchy" accent />
          <Stat label="dependence" value="may not" note="correlated inputs" />
        </StatGrid>
        <Readout>
          The bell is a model, not a guarantee. Check the assumptions before
          quoting a standard deviation; a single outlier can dominate the mean.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not assume normality because a histogram looks bell-shaped. Test the
        tails, the dependence and the variance. For heavy-tailed data, use
        robust statistics or the distribution that actually generated the data.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const dice = useBell((s) => s.dice);
  const sides = useBell((s) => s.sides);
  const mode = useBell((s) => s.mode);
  const samples = useBell((s) => s.samples);
  const seed = useBell((s) => s.seed);
  const set = useBell((s) => s.set);
  const reset = useBell((s) => s.reset);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Change the number of dice, the faces and the sample size. The bell
        appears when the adding does.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Mode"
            value={mode}
            options={[
              { value: "exact", label: "Exact" },
              { value: "sample", label: "Sample" },
            ]}
            onChange={(next) => set("mode", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <HistogramScene dice={dice} sides={sides} mode={mode} samples={samples} seed={seed} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Dice" value={dice} min={1} max={12} onChange={(next) => set("dice", next)} accent="var(--a1)" />
          <Slider label="Sides" value={sides} min={2} max={12} onChange={(next) => set("sides", next)} accent="var(--a2)" />
          <Slider label="Samples" value={samples} min={100} max={5000} onChange={(next) => set("samples", next)} accent="var(--a1)" />
          <Slider label="Seed" value={seed} min={0} max={9999} onChange={(next) => set("seed", next)} accent="var(--a2)" />
        </div>
      </Panel>
    </Beat>
  );
}

export function BellExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => bellStoreFromScene(scene));
  return (
    <BellStoreProvider store={store}>
      <BellUrlSync />
      <ExhibitShell slug="bell">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="bell" />
      </ExhibitShell>
    </BellStoreProvider>
  );
}
