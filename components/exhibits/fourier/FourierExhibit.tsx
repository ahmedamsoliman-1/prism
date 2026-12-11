"use client";

import { useMemo, useState } from "react";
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
  gibbsOvershoot,
  harmonicAmplitude,
  idealSquare,
  squareWave,
} from "@/lib/math/fourier";
import { FourierStoreProvider, FourierUrlSync, fourierStoreFromScene, useFourier } from "./store";
import { HarmonicAudio } from "./HarmonicAudio";

function WaveScene({ harmonics, show }: { harmonics: number; show: string }) {
  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const showTime = show !== "spectrum";
    const showSpectrum = show !== "time";
    const timeWidth = showSpectrum ? width * 0.68 : width - 20;
    const left = 42;
    const top = 26;
    const bottom = height - 42;
    const mid = (top + bottom) / 2;
    const amplitude = (bottom - top) * 0.4;

    if (showTime) {
      const xFor = (t: number) => left + t * (timeWidth - left);
      const yFor = (value: number) => mid - value * amplitude;

      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      for (const y of [0.25, 0.5, 0.75, 1]) {
        ctx.beginPath();
        ctx.moveTo(left, mid - y * amplitude);
        ctx.lineTo(timeWidth, mid - y * amplitude);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(left, mid + y * amplitude);
        ctx.lineTo(timeWidth, mid + y * amplitude);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(138,144,162,0.3)";
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      for (let i = 0; i <= 400; i += 1) {
        const t = i / 400;
        const x = xFor(t);
        const y = yFor(idealSquare(t));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "rgba(251,146,60,0.95)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 600; i += 1) {
        const t = i / 600;
        const x = xFor(t);
        const y = yFor(squareWave(t, harmonics));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.fillText("time", left, height - 12);
      ctx.fillText("+1", left, top + 2);
      ctx.fillText("−1", left, bottom + 12);
      ctx.fillStyle = "rgba(251,146,60,0.95)";
      ctx.fillText(`${harmonics} harmonics`, left + 70, top + 2);
    }

    if (showSpectrum) {
      const spectrumLeft = showTime ? width * 0.72 : left;
      const spectrumRight = width - 18;
      const baseline = bottom;
      const maxHeight = bottom - top;
      const odd = Array.from({ length: harmonics }, (_, i) => 2 * i + 1);

      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.moveTo(spectrumLeft, baseline);
      ctx.lineTo(spectrumRight, baseline);
      ctx.stroke();

      const barWidth = (spectrumRight - spectrumLeft) / Math.max(1, odd.length);
      odd.forEach((n, index) => {
        const amplitude = harmonicAmplitude(n);
        const height = amplitude * maxHeight * 1.8;
        ctx.fillStyle =
          index === odd.length - 1
            ? "rgba(251,146,60,0.95)"
            : "rgba(244,114,182,0.55)";
        ctx.fillRect(
          spectrumLeft + index * barWidth + 1,
          baseline - height,
          Math.max(2, barWidth - 3),
          height,
        );
      });

      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.fillText("frequency", spectrumLeft, height - 12);
      ctx.fillText("1, 3, 5, …", spectrumLeft, top + 2);
    }
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 8}
      ariaLabel={`A partial square wave made from ${harmonics} odd harmonics, beside its spectrum.`}
      description={`The square wave is the sum of ${harmonics} odd sine harmonics; the spectrum shows amplitudes falling as 4/(pi n).`}
    />
  );
}

function ColdOpen() {
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="A square wave is made of sines.">
      <P>
        A square wave has flat tops and vertical edges — nothing sine-shaped
        about it. Add sines at the right frequencies and it appears.
      </P>
      <Panel className="flex flex-col gap-6">
        <WaveScene harmonics={1} show="time" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-faint">one sine</span>
          <span className="font-mono text-[11px] text-faint">
            1, 3, 5, 7, … only odd harmonics
          </span>
        </div>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const harm = useFourier((s) => s.harm);
  const show = useFourier((s) => s.show);
  const set = useFourier((s) => s.set);
  return (
    <Beat id="intuition" n="02" name="Intuition" title="Add odd harmonics; sharpen the edge.">
      <P>
        Each harmonic is a sine with amplitude <Num>4/(πn)</Num>. Add them and
        the sum hugs the square wave more closely — except at the jump, where it
        always overshoots.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="View"
            value={show}
            options={[
              { value: "both", label: "Time + spectrum" },
              { value: "time", label: "Time" },
              { value: "spectrum", label: "Spectrum" },
            ]}
            onChange={(next) => set("show", next)}
          />
          <span className="mono-label">{harm} harmonics</span>
        </div>
        <WaveScene harmonics={harm} show={show} />
        <Slider
          label="Harmonics"
          value={harm}
          min={1}
          max={64}
          onChange={(next) => set("harm", next)}
          accent="var(--a1)"
        />
        <HarmonicAudio harmonics={harm} />
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const harm = useFourier((s) => s.harm);
  const list = Array.from({ length: Math.min(8, harm) }, (_, i) => 2 * i + 1);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="The recipe is a list of amplitudes.">
      <P>
        A spectrum is not a different signal. It is the ingredient list: which
        frequencies, and how much of each. The square wave uses only odd
        harmonics.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {list.map((n) => (
            <div key={n} className="bg-bg p-4">
              <p className="mono-label">harmonic {n}</p>
              <p className="mt-1.5 font-mono text-lg text-ink">
                {harmonicAmplitude(n).toFixed(4)}
              </p>
              <p className="mt-1 font-mono text-[10px] text-faint">
                4 / ({n}π)
              </p>
            </div>
          ))}
        </div>
        <Readout>
          amplitude falls as 1/n · higher harmonics are quieter but carry the
          sharp edge
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useFourier((s) => s.step);
  const set = useFourier((s) => s.set);
  const harm = useFourier((s) => s.harm);
  const overshoot = useMemo(() => gibbsOvershoot(harm), [harm]);

  const steps = [
    {
      parts: [
        { tex: "f(t)", name: "f" },
        { tex: "\\approx" },
        { tex: "\\sum_{k=1}^{N}", name: "sum" },
        { tex: "\\frac{4}{(2k-1)\\pi}\\sin(2\\pi(2k-1)t)", name: "term" },
      ],
      note: "A finite sum of odd sines.",
    },
    {
      parts: [
        { tex: "\\hat{f}(n)", name: "coef" },
        { tex: "=" },
        { tex: "\\frac{4}{\\pi n}", name: "odd" },
        { tex: "\\quad n \\text{ odd}" },
      ],
      note: "The spectrum of a square wave.",
    },
    {
      parts: [
        { tex: "\\text{overshoot}", name: "g" },
        { tex: "\\to" },
        { tex: "\\frac{\\pi}{2}\\mathrm{Si}(\\pi)-1", name: "limit" },
        { tex: "\\approx 0.179" },
      ],
      note: "Gibbs: the ringing does not vanish.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="A sum of odd sines, forever.">
      <P>
        The series converges to the square wave everywhere except at the jumps,
        where it converges to the midpoint and overshoots by about 9% of the
        jump height. More harmonics narrow the overshoot; they never remove it.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Fourier series"
          describeStep={(index) => ["Partial sum", "Spectrum", "Gibbs"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
        <Readout>
          with {harm} harmonics, the measured overshoot is{" "}
          {overshoot.toFixed(3)} above 1
        </Readout>
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const harm = useFourier((s) => s.harm);
  const set = useFourier((s) => s.set);
  const overshoot = useMemo(() => gibbsOvershoot(harm), [harm]);
  return (
    <Beat id="reveal" n="05" name="The reveal" title="Time and frequency are one object.">
      <P>
        The waveform and the spectrum carry the same information. Filtering a
        signal is multiplying its spectrum; a sharp edge is a long tail of high
        frequencies.
      </P>
      <Panel className="flex flex-col gap-6">
        <WaveScene harmonics={harm} show="both" />
        <Slider label="Harmonics" value={harm} min={1} max={64} onChange={(next) => set("harm", next)} accent="var(--a2)" />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="harmonics" value={harm} />
          <Stat label="first amplitude" value={(4 / Math.PI).toFixed(3)} note="4/π" />
          <Stat label="overshoot" value={overshoot.toFixed(3)} note="above the flat top" accent />
        </StatGrid>
      </Panel>
      <Note>
        This is why a low-pass filter blurs an edge and why a hard cut in
        frequency space rings in time. JPEG, audio codecs and radio all live on
        this trade.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="The ringing is not a bug in the drawing.">
      <P>
        Truncate the series and the edge rings. Every reconstruction that drops
        high frequencies does this — the sharper the edge, the louder the ring.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="1 harmonic" value="a sine" note="no edge at all" />
          <Stat label="9 harmonics" value="wobbly square" note="recognisable" />
          <Stat label="64 harmonics" value="sharp, still ringing" note="Gibbs" accent />
        </StatGrid>
        <Readout>
          The fix is not “more harmonics” — it is windowing, smoothing, or
          accepting the band limit. JPEG uses the same DCT and shows blocking
          instead of ringing.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not treat a truncated Fourier series as a faithful reconstruction.
        Choose a window and state the band limit. For images, use the codec the
        format expects; for audio, dither and anti-alias.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const harm = useFourier((s) => s.harm);
  const show = useFourier((s) => s.show);
  const set = useFourier((s) => s.set);
  const reset = useFourier((s) => s.reset);
  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Add harmonics one at a time. Watch the edge sharpen and the overshoot
        refuse to leave.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="View"
            value={show}
            options={[
              { value: "both", label: "Both" },
              { value: "time", label: "Time" },
              { value: "spectrum", label: "Spectrum" },
            ]}
            onChange={(next) => set("show", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <Slider label="Harmonics" value={harm} min={1} max={64} onChange={(next) => set("harm", next)} accent="var(--a1)" />
        <WaveScene harmonics={harm} show={show} />
        <HarmonicAudio harmonics={harm} />
      </Panel>
    </Beat>
  );
}

export function FourierExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => fourierStoreFromScene(scene));
  return (
    <FourierStoreProvider store={store}>
      <FourierUrlSync />
      <ExhibitShell slug="fourier">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="fourier" />
      </ExhibitShell>
    </FourierStoreProvider>
  );
}
