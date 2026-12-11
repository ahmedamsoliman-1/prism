"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  formatPercent,
  frequencySentence,
  likelihoodRatio,
  populationCounts,
  positiveRate,
  posterior,
  repeatedPosterior,
} from "@/lib/math/bayes";
import { BayesStoreProvider, BayesUrlSync, bayesStoreFromScene, useBayes } from "./store";

function inputs(prev: number, sens: number, spec: number) {
  return { prior: prev / 1000, sensitivity: sens / 100, specificity: spec / 100 };
}

function PopulationScene({
  prev,
  sens,
  spec,
}: {
  prev: number;
  sens: number;
  spec: number;
}) {
  const counts = populationCounts(10_000, inputs(prev, sens, spec));

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const side = Math.min(width, height);
    const cell = side / 100;
    const left = (width - side) / 2;
    const top = (height - side) / 2;
    let index = 0;

    for (let row = 0; row < 100; row += 1) {
      for (let col = 0; col < 100; col += 1) {
        let color = "rgba(255,255,255,0.045)";
        if (index < counts.sick) {
          color =
            index < counts.truePositives
              ? "rgba(244,114,182,0.95)"
              : "rgba(244,114,182,0.28)";
        } else if (index < counts.sick + counts.falsePositives) {
          color = "rgba(167,139,250,0.7)";
        }
        ctx.fillStyle = color;
        ctx.fillRect(left + col * cell, top + row * cell, cell + 0.2, cell + 0.2);
        index += 1;
      }
    }

    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(left, top, side, side);
  };

  return (
    <Stage
      draw={draw}
      aspect={1.35}
      ariaLabel={`A grid of 10,000 people: ${counts.truePositives} true positives, ${counts.falsePositives} false positives, ${counts.falseNegatives} false negatives and ${counts.trueNegatives} true negatives.`}
      description={frequencySentence(10_000, inputs(prev, sens, spec))}
    />
  );
}

function ColdOpen() {
  const [guess, setGuess] = useState<number | null>(null);
  const actual = 99 / 1098;

  return (
    <Beat id="cold-open" n="01" name="Cold open" title="A 99% test. A positive result.">
      <P>
        One person in a thousand has a condition. The test is 99% sensitive and
        99% specific. You test positive. What is the chance you have it?
      </P>
      <Panel className="flex flex-col gap-6 px-6 py-10">
        <div className="flex flex-wrap justify-center gap-3">
          {[0.99, 0.5, 0.09].map((option) => (
            <button
              key={option}
              type="button"
              className={`rounded-xl border px-5 py-3 font-mono text-lg transition-colors ${
                guess === option
                  ? "border-[var(--a1)] text-ink"
                  : "border-line text-muted hover:border-line-strong hover:text-ink"
              }`}
              onClick={() => setGuess(option)}
            >
              {Math.round(option * 100)}%
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-center font-mono text-[12px] text-faint">
          {guess === null
            ? "pick an answer — the grid below will show the truth"
            : guess === 0.09
              ? "close. The exact answer is about 9%."
              : `not quite. The answer is about ${formatPercent(actual)}.`}
        </p>
        {guess !== null ? (
          <p className="mx-auto max-w-[52ch] text-center text-sm leading-6 text-muted">
            The test is accurate. The condition is rare. Most positive results
            are false positives — not because the test lies, but because there
            are far more healthy people to test.
          </p>
        ) : null}
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const prev = useBayes((s) => s.prev);
  const sens = useBayes((s) => s.sens);
  const spec = useBayes((s) => s.spec);
  const set = useBayes((s) => s.set);
  const counts = populationCounts(10_000, inputs(prev, sens, spec));

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Draw the population, not the percentage.">
      <P>
        Ten thousand people is a picture you can count. Pink is sick; violet is
        a false positive. Slide the prevalence and watch the violet block
        swallow the pink one.
      </P>
      <Panel className="flex flex-col gap-6">
        <PopulationScene prev={prev} sens={sens} spec={spec} />
        <Slider
          label="Prevalence per 1,000"
          value={prev}
          min={1}
          max={500}
          onChange={(next) => set("prev", next)}
          format={(value) => `${(value / 10).toFixed(1)}%`}
          accent="var(--a1)"
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-faint">
          <span><span className="text-[var(--a1)]">■</span> sick · positive</span>
          <span><span className="text-[color-mix(in_oklab,var(--a1)_28%,transparent)]">■</span> sick · negative</span>
          <span><span className="text-[var(--a2)]">■</span> healthy · positive</span>
          <span><span className="text-muted">■</span> healthy · negative</span>
        </div>
        <Readout>
          {counts.sick} sick · {counts.healthy} healthy · {counts.truePositives} true positives · {counts.falsePositives} false positives
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const prev = useBayes((s) => s.prev);
  const sens = useBayes((s) => s.sens);
  const spec = useBayes((s) => s.spec);
  const tests = useBayes((s) => s.tests);
  const set = useBayes((s) => s.set);
  const model = inputs(prev, sens, spec);
  const counts = populationCounts(10_000, model);
  const result = posterior(model);
  const sequential = repeatedPosterior(model, tests);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Count the four boxes.">
      <P>
        Every person falls into one of four boxes. The posterior is the share
        of the positive column that is also in the sick row.
      </P>
      <Panel className="flex flex-col gap-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Sensitivity" value={sens} min={50} max={100} onChange={(next) => set("sens", next)} format={(v) => `${v}%`} accent="var(--a1)" />
          <Slider label="Specificity" value={spec} min={50} max={100} onChange={(next) => set("spec", next)} format={(v) => `${v}%`} accent="var(--a2)" />
        </div>
        <Slider
          label="Independent positive tests"
          value={tests}
          min={1}
          max={3}
          onChange={(next) => set("tests", next)}
          format={(value) => `${value} positive${value === 1 ? "" : "s"}`}
          accent="var(--a1)"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] border-collapse text-left font-mono text-[12px]">
            <caption className="sr-only">Confusion matrix for 10,000 people</caption>
            <thead>
              <tr className="text-faint">
                <th scope="col" className="border-b border-line py-2 pr-4 font-medium">group</th>
                <th className="border-b border-line py-2 pr-4 font-medium">positive</th>
                <th className="border-b border-line py-2 font-medium">negative</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="border-b border-line py-3 pr-4 text-left font-medium text-[var(--a1)]">sick</th>
                <td className="border-b border-line py-3 pr-4 text-ink">{counts.truePositives}</td>
                <td className="border-b border-line py-3 text-muted">{counts.falseNegatives}</td>
              </tr>
              <tr>
                <th scope="row" className="border-b border-line py-3 pr-4 text-left font-medium text-[var(--a2)]">healthy</th>
                <td className="border-b border-line py-3 pr-4 text-ink">{counts.falsePositives}</td>
                <td className="border-b border-line py-3 text-muted">{counts.trueNegatives}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="P(positive)" value={positiveRate(model).toFixed(4)} note="the denominator" />
          <Stat label="P(sick | positive)" value={formatPercent(result)} note="one test" />
          <Stat label={`P(sick | ${tests} positive${tests === 1 ? "" : "s"})`} value={formatPercent(sequential)} note="updated prior" accent />
          <Stat label="likelihood ratio" value={likelihoodRatio(model).toFixed(1)} note="sensitivity / false-positive rate" />
        </StatGrid>
        <Readout>{frequencySentence(10_000, model)}</Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useBayes((s) => s.step);
  const set = useBayes((s) => s.set);
  const prev = useBayes((s) => s.prev);
  const sens = useBayes((s) => s.sens);
  const spec = useBayes((s) => s.spec);
  const model = inputs(prev, sens, spec);
  const p = model.prior.toFixed(4);
  const se = model.sensitivity.toFixed(2);
  const sp = model.specificity.toFixed(2);

  const steps = [
    {
      parts: [
        { tex: "P(\\text{sick}\\mid +)", name: "post" },
        { tex: "=" },
        { tex: "\\frac{P(+\\mid\\text{sick})P(\\text{sick})}{P(+)}", name: "bayes" },
      ],
      note: "Bayes' theorem, in one line.",
    },
    {
      parts: [
        { tex: "P(+)", name: "denom" },
        { tex: "=" },
        { tex: `${se}\\cdot${p} + (1-${sp})\\cdot(1-${p})` },
      ],
      note: "True positives plus false positives.",
    },
    {
      parts: [
        { tex: "P(\\text{sick}\\mid +)", name: "post" },
        { tex: "=" },
        { tex: `\\frac{${se}\\cdot${p}}{${se}\\cdot${p} + (1-${sp})\\cdot(1-${p})}` },
        { tex: `\\approx ${posterior(model).toFixed(3)}` },
      ],
      note: "With the numbers on the sliders.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="The denominator is the whole story.">
      <P>
        The numerator is true positives. The denominator adds false positives —
        and on a rare condition that second term dominates.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Bayes derivation"
          describeStep={(index) => ["Bayes", "Denominator", "With your numbers"][index] ?? "Step"}
          autoMs={1700}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const prev = useBayes((s) => s.prev);
  const sens = useBayes((s) => s.sens);
  const spec = useBayes((s) => s.spec);
  const model = inputs(prev, sens, spec);
  const counts = populationCounts(10_000, model);
  const totalPositive = counts.truePositives + counts.falsePositives;
  const share = totalPositive === 0 ? 0 : counts.truePositives / totalPositive;

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Most positives are false.">
      <P>
        The positive row has two kinds of people. The question is not how
        accurate the test is; it is how many healthy people were tested.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex h-16 overflow-hidden rounded-xl border border-line" aria-hidden="true">
          <div className="flex items-center justify-center bg-[var(--a1)] font-mono text-[11px] text-[#1b0d14]" style={{ width: `${share * 100}%` }}>
            {counts.truePositives}
          </div>
          <div className="flex flex-1 items-center justify-center bg-[var(--a2)] font-mono text-[11px] text-[#170f1e]">
            {counts.falsePositives}
          </div>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="true positives" value={counts.truePositives} note="sick and positive" />
          <Stat label="false positives" value={counts.falsePositives} note="healthy and positive" accent />
          <Stat label="positive predictive value" value={formatPercent(posterior(model))} note="what a positive means" />
        </StatGrid>
        <Readout>
          Of {totalPositive} positives, {counts.truePositives} are truly sick. The other {counts.falsePositives} are healthy.
        </Readout>
      </Panel>
      <Note>
        This is not a criticism of the test. It is the arithmetic of a rare
        prior. Screening programs raise the prior by testing people with
        symptoms or risk factors; that is why targeted testing is different
        from testing everyone.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Base-rate neglect is the default.">
      <P>
        Doctors, journalists and juries all make this mistake. The percentage
        sounds like an answer, but it is a conditional probability with the
        condition left out.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="P(+ | sick)" value="99%" note="sensitivity" />
          <Stat label="P(sick | +)" value="9%" note="posterior at 1 in 1,000" accent />
          <Stat label="the gap" value="90 points" note="accuracy is not a verdict" />
        </StatGrid>
        <Readout>
          Ask for natural frequencies: “of 10,000 people, how many test
          positive, and how many of those are sick?” Percentages hide the
          denominator.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        A test result is evidence, not a diagnosis. Before acting, combine it
        with the prior, confirm with a second independent test, and state the
        base rate. The same arithmetic applies to spam filters, fraud alerts and
        hiring screens.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const prev = useBayes((s) => s.prev);
  const sens = useBayes((s) => s.sens);
  const spec = useBayes((s) => s.spec);
  const tests = useBayes((s) => s.tests);
  const set = useBayes((s) => s.set);
  const reset = useBayes((s) => s.reset);
  const model = inputs(prev, sens, spec);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Move all three numbers. Watch the posterior do things your intuition
        will not.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider label="Prevalence per 1,000" value={prev} min={1} max={500} onChange={(next) => set("prev", next)} format={(v) => `${(v / 10).toFixed(1)}%`} accent="var(--a1)" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Sensitivity" value={sens} min={50} max={100} onChange={(next) => set("sens", next)} format={(v) => `${v}%`} accent="var(--a1)" />
          <Slider label="Specificity" value={spec} min={50} max={100} onChange={(next) => set("spec", next)} format={(v) => `${v}%`} accent="var(--a2)" />
        </div>
        <Slider
          label="Independent positive tests"
          value={tests}
          min={1}
          max={3}
          onChange={(next) => set("tests", next)}
          format={(value) => `${value} positive${value === 1 ? "" : "s"}`}
          accent="var(--a1)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="posterior" value={formatPercent(posterior(model))} accent />
          <Stat label="P(positive)" value={formatPercent(positiveRate(model), 2)} />
          <Stat label="false discovery" value={formatPercent(1 - posterior(model))} />
        </StatGrid>
        <button type="button" className="btn btn-ghost self-start" onClick={reset}>
          Reset
        </button>
      </Panel>
    </Beat>
  );
}

export function BayesExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => bayesStoreFromScene(scene));
  return (
    <BayesStoreProvider store={store}>
      <BayesUrlSync />
      <ExhibitShell slug="bayes">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="bayes" />
      </ExhibitShell>
    </BayesStoreProvider>
  );
}
