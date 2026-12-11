"use client";

import { useRef, useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { canvasPoint, Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  binaryFraction,
  floatBits,
  formatGap,
  nextUp,
  ulp,
} from "@/lib/math/float";
import { joinClasses } from "@/lib/utils";
import { FloatStoreProvider, FloatUrlSync, floatStoreFromScene, useFloat } from "./store";

const PRESETS = [
  ["0.1", "0.2"],
  ["0.1", "0.7"],
  ["1", "1e-16"],
  ["1e16", "1"],
  ["0.3", "0.3"],
] as const;

const MAGNITUDES = [0, 3, 6, 9, 12, 15, 16];

function asNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function GapScene({
  magnitude,
  onPickMag,
}: {
  magnitude: number;
  onPickMag?: (magnitude: number) => void;
}) {
  const draggingRef = useRef(false);
  const center = 10 ** magnitude;
  const gap = ulp(center);

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const midY = height / 2;
    const left = 54;
    const right = width - 24;
    const stepX = (right - left) / 8;

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, midY);
    ctx.lineTo(right, midY);
    ctx.stroke();

    ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let i = 0; i <= 8; i += 1) {
      const x = left + i * stepX;
      const value = center + (i - 4) * gap;
      ctx.strokeStyle = i === 4 ? "rgba(251,191,36,0.95)" : "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(x, midY - (i === 4 ? 18 : 10));
      ctx.lineTo(x, midY + (i === 4 ? 18 : 10));
      ctx.stroke();

      ctx.fillStyle = i === 4 ? "rgba(251,191,36,1)" : "rgba(138,144,162,0.9)";
      const label = value.toExponential(2);
      ctx.fillText(label, x, midY + 26);

      ctx.fillStyle = "rgba(91,97,114,0.9)";
      ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(i === 4 ? "you are here" : `+${i - 4}`, x, midY - 28);
      ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(232,234,240,0.9)";
    ctx.fillText(`one tick = ${formatGap(gap)}`, left, 24);
    ctx.fillStyle = "rgba(138,144,162,0.8)";
    ctx.fillText(
      `the doubles around ${center.toExponential(1)}`,
      left,
      height - 44,
    );

    const rulerY = height - 14;
    ctx.strokeStyle = onPickMag ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, rulerY);
    ctx.lineTo(right, rulerY);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (const exponent of [0, 4, 8, 12, 16]) {
      const x = left + (exponent / 16) * (right - left);
      ctx.strokeStyle = "rgba(251,191,36,0.55)";
      ctx.beginPath();
      ctx.moveTo(x, rulerY - 4);
      ctx.lineTo(x, rulerY + 4);
      ctx.stroke();
      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.fillText(`10^${exponent}`, x, rulerY + 6);
    }
    if (onPickMag) {
      ctx.fillStyle = "rgba(251,191,36,0.8)";
      ctx.textAlign = "left";
      ctx.fillText("drag the ruler", left, rulerY - 18);
    }
  };

  const pick = (
    canvas: HTMLCanvasElement,
    event: { clientX: number; clientY: number },
  ) => {
    if (!onPickMag) return;
    const point = canvasPoint(canvas, event);
    const rect = canvas.getBoundingClientRect();
    const left = 54;
    const right = rect.width - 24;
    if (point.y < rect.height - 46) return;
    const ratio = Math.min(1, Math.max(0, (point.x - left) / Math.max(1, right - left)));
    onPickMag(Math.round(ratio * 16));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!onPickMag) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(event.currentTarget, event);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current || !onPickMag) return;
    pick(event.currentTarget, event);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel={`A number line around ${center} with ticks spaced ${gap} apart.`}
      description={`Around ${center}, adjacent doubles are ${gap} apart. Drag the bottom ruler to change magnitude.`}
      canvasClassName={onPickMag ? "cursor-crosshair" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    />
  );
}

function ColdOpen() {
  const [checked, setChecked] = useState(false);
  return (
    <Beat
      id="cold-open"
      n="01"
      name="Cold open"
      title="The obvious sum is wrong."
    >
      <P>
        Every language you have ever used will tell you this is true. It is
        not. Press the equals sign and check.
      </P>
      <Panel className="flex flex-col items-center gap-8 px-6 py-12 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-2xl text-ink sm:text-3xl">
          <span>0.1</span>
          <span className="text-faint">+</span>
          <span>0.2</span>
          <button
            type="button"
            onClick={() => setChecked(true)}
            className={joinClasses(
              "rounded-lg border px-3 py-1 font-mono text-2xl transition-colors sm:text-3xl",
              checked
                ? "border-[var(--rgb-r)] text-[var(--rgb-r)]"
                : "border-line-strong text-muted hover:border-[var(--a1)] hover:text-ink",
            )}
            aria-label="Check whether 0.1 plus 0.2 equals 0.3"
          >
            {checked ? "≠" : "="}
          </button>
          <span>0.3</span>
        </div>
        <p aria-live="polite" className="min-h-6 font-mono text-[12px] text-faint">
          {checked
            ? "0.1 + 0.2 = 0.30000000000000004. The gap is real."
            : "press the equals sign"}
        </p>
        <p className="max-w-[44ch] text-sm leading-6 text-muted">
          Nothing is broken. The number line your machine can represent is not
          the one you learned in school.
        </p>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const mag = useFloat((s) => s.mag);
  const set = useFloat((s) => s.set);
  return (
    <Beat
      id="intuition"
      n="02"
      name="Intuition"
      title="The number line has gaps."
    >
      <P>
        A double is a fraction with 53 significant bits. Between any two
        representable numbers there is a gap, and the gap is not constant: it
        doubles every time the exponent grows.
      </P>
      <Panel className="flex flex-col gap-6">
        <GapScene magnitude={mag} onPickMag={(next) => set("mag", next)} />
        <Slider
          label="Magnitude"
          value={mag}
          min={0}
          max={16}
          onChange={(next) => set("mag", next)}
          format={(value) => `10^${value}`}
          accent="var(--a1)"
        />
        <Readout>
          around 10^{mag}, adjacent doubles are {formatGap(ulp(10 ** mag))} apart
        </Readout>
      </Panel>
      <Note variant="warning" title="Not evenly spaced">
        There are as many doubles between 1 and 2 as there are between 2 and 4
        — the interval is twice as wide, so each gap is twice as large.
      </Note>
    </Beat>
  );
}

function Mechanism() {
  const a = useFloat((s) => s.a);
  const b = useFloat((s) => s.b);
  const n = useFloat((s) => s.n);
  const set = useFloat((s) => s.set);
  const x = asNumber(a);
  const y = asNumber(b);
  const sum = x + y;

  return (
    <Beat
      id="mechanism"
      n="03"
      name="Mechanism"
      title="Type a decimal, get the nearest double."
    >
      <P>
        A decimal like <Num>0.1</Num> has no finite binary expansion. The
        machine stores the closest double it can, then adds those stored values.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="mono-label">a</span>
            <input
              className="kit-hex-input w-36"
              value={a}
              inputMode="decimal"
              spellCheck={false}
              onChange={(event) => set("a", event.target.value)}
              aria-label="First number"
            />
          </label>
          <span className="pb-3 font-mono text-lg text-faint">+</span>
          <label className="flex flex-col gap-1.5">
            <span className="mono-label">b</span>
            <input
              className="kit-hex-input w-36"
              value={b}
              inputMode="decimal"
              spellCheck={false}
              onChange={(event) => set("b", event.target.value)}
              aria-label="Second number"
            />
          </label>
          <span className="pb-3 font-mono text-lg text-faint">=</span>
          <span className="pb-2 font-mono text-xl text-ink">{sum}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map(([left, right]) => (
            <button
              key={`${left}+${right}`}
              type="button"
              className="chip transition-colors hover:border-line-strong hover:text-ink"
              onClick={() => {
                set("a", left);
                set("b", right);
              }}
            >
              {left} + {right}
            </button>
          ))}
        </div>

        <StatGrid className="sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="a as double" value={x} note="the value actually stored" />
          <Stat label="a bits" value={`0x${floatBits(x).toString(16).padStart(16, "0")}`} note="sign · exponent · fraction" />
          <Stat label="ulp(a)" value={formatGap(ulp(x))} note="gap to the next double" />
          <Stat label="a + b" value={sum} note="the displayed result" accent />
        </StatGrid>

        <div className="flex flex-col gap-2">
          <Readout>0.1 in binary: {binaryFraction(0.1, 48)}</Readout>
          <Readout>0.2 in binary: {binaryFraction(0.2, 48)}</Readout>
          <Readout>next double above a: {nextUp(x)} · additions to reach b: {n}</Readout>
        </div>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useFloat((s) => s.step);
  const set = useFloat((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "0.1", name: "a" },
        { tex: "=" },
        { tex: "0.0001100110011\\ldots_2", name: "bin" },
      ],
      note: "The binary expansion of one tenth repeats forever.",
    },
    {
      parts: [
        { tex: "0.1", name: "a" },
        { tex: "\\approx" },
        { tex: "0.10000000000000000555\\ldots", name: "stored" },
      ],
      note: "The stored double is the nearest 53-bit fraction.",
    },
    {
      parts: [
        { tex: "0.1 + 0.2", name: "sum" },
        { tex: "=" },
        { tex: "0.30000000000000004", name: "result" },
        { tex: "\\neq 0.3" },
      ],
      note: "Two roundings, one visible gap.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="A double is a binary fraction.">
      <P>
        The equation is not an error message. It is the shortest decimal that
        round-trips to the double the sum produced.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Binary representation"
          describeStep={(index) =>
            ["One tenth in binary", "The stored double", "The sum"][index] ?? "Step"
          }
          autoMs={1600}
        />
        <EquationSteps
          steps={steps}
          index={step}
          onChange={(next) => set("step", next)}
        />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const mag = useFloat((s) => s.mag);
  const set = useFloat((s) => s.set);
  const center = 10 ** mag;

  return (
    <Beat
      id="reveal"
      n="05"
      name="The reveal"
      title="Precision is relative, not absolute."
    >
      <P>
        At <Num>1</Num>, the next double is about <Num>2.2 × 10⁻¹⁶</Num> away.
        At <Num>10¹⁶</Num>, it is <Num>2</Num> away — the integers themselves
        have gaps.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Magnitude"
          value={mag}
          min={0}
          max={16}
          onChange={(next) => set("mag", next)}
          format={(value) => `10^${value}`}
          accent="var(--a1)"
        />
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {MAGNITUDES.map((exponent) => {
            const value = 10 ** exponent;
            return (
              <div key={exponent} className="bg-bg p-4">
                <p className="mono-label">10^{exponent}</p>
                <p className="mt-1.5 font-mono text-sm text-ink">{formatGap(ulp(value))}</p>
                <p className="mt-1 font-mono text-[10px] text-faint">gap per tick</p>
              </div>
            );
          })}
        </div>
        <Readout live={false}>
          at 10^{mag}, there are {formatGap(ulp(center))} between adjacent doubles
        </Readout>
      </Panel>
      <Note>
        At <Num>2⁵³</Num>, the gap is <Num>2</Num>: the double after{" "}
        <Num>9007199254740992</Num> is <Num>9007199254740994</Num>. Integers
        stop being exact one by one.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  const n = useFloat((s) => s.n);
  const set = useFloat((s) => s.set);

  let repeated = 0;
  for (let i = 0; i < n; i += 1) repeated += 0.1;
  const exact = n / 10;
  const cents = Math.round(repeated * 100) / 100;

  return (
    <Beat
      id="how-it-fails"
      n="06"
      name="How it fails"
      title="Money is counted, not floated."
    >
      <P>
        Add <Num>0.1</Num> to itself many times. The error starts invisible and
        accumulates. In a checkout, invisible is still wrong.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Additions"
          value={n}
          min={1}
          max={1000}
          onChange={(next) => set("n", next)}
          format={(value) => `${value} × 0.1`}
          accent="var(--rgb-r)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="repeated sum" value={repeated} note="the loop's result" />
          <Stat label="n / 10" value={exact} note="the exact decimal" />
          <Stat
            label="error"
            value={formatGap(Math.abs(repeated - exact))}
            note="grows with n"
            accent
          />
        </StatGrid>
        <Readout>
          rounded to cents: {cents.toFixed(2)} · the customer sees{" "}
          {(Math.round(exact * 100) / 100).toFixed(2)}
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Money is an integer number of cents (or a decimal library).{" "}
        <Num>0.1 + 0.2</Num> is fine for graphics; it is not fine for a ledger.
        The same rule applies to accumulated timers, scores and counters.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const a = useFloat((s) => s.a);
  const b = useFloat((s) => s.b);
  const n = useFloat((s) => s.n);
  const set = useFloat((s) => s.set);
  const reset = useFloat((s) => s.reset);
  const x = asNumber(a);
  const y = asNumber(b);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Nothing told, everything available. Try <Num>1e16 + 1</Num>, then try
        adding <Num>1</Num> a million times.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="mono-label">a</span>
            <input className="kit-hex-input w-36" value={a} onChange={(e) => set("a", e.target.value)} aria-label="Sandbox first number" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="mono-label">b</span>
            <input className="kit-hex-input w-36" value={b} onChange={(e) => set("b", e.target.value)} aria-label="Sandbox second number" />
          </label>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <Slider
          label="Repeated additions"
          value={n}
          min={1}
          max={1000}
          onChange={(next) => set("n", next)}
          accent="var(--a1)"
        />
        <StatGrid className="sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="a + b" value={x + y} />
          <Stat label="a − b" value={x - y} />
          <Stat label="a × b" value={x * y} />
          <Stat label="a / b" value={y === 0 ? "—" : x / y} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

export function FloatExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => floatStoreFromScene(scene));
  return (
    <FloatStoreProvider store={store}>
      <FloatUrlSync />
      <ExhibitShell slug="float">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="float" />
      </ExhibitShell>
    </FloatStoreProvider>
  );
}
