"use client";

import { useRef, useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { canvasPoint, Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  formatSlope,
  localApproximation,
  numericDerivative,
  presetById,
  PRESETS,
  secantThrough,
  tangentLine,
  zoomWindow,
} from "@/lib/math/calculus";
import { DerivativeStoreProvider, DerivativeUrlSync, derivativeStoreFromScene, useDerivative } from "./store";

function PlotScene({
  presetId,
  x,
  h,
  zoom,
  showSecant,
  onPickX,
}: {
  presetId: string;
  x: number;
  h: number;
  zoom: number;
  showSecant: boolean;
  onPickX?: (x: number) => void;
}) {
  const draggingRef = useRef(false);
  const preset = presetById(presetId);
  const base: [number, number] = preset.domain;
  const window = zoomWindow(x, base[1] - base[0], 2 ** zoom);
  const minX = Math.max(preset.domain[0], window.min);
  const maxX = Math.min(preset.domain[1], window.max);
  const span = Math.max(1e-6, maxX - minX);
  const tangent = tangentLine(preset.f, preset.derivative, x);
  const secant = secantThrough(preset.f, x, h);

  const pick = (
    canvas: HTMLCanvasElement,
    event: { clientX: number; clientY: number },
  ) => {
    if (!onPickX) return;
    const point = canvasPoint(canvas, event);
    const rect = canvas.getBoundingClientRect();
    const left = 44;
    const right = rect.width - 20;
    if (point.x < left || point.x > right) return;
    const ratio = (point.x - left) / Math.max(1, right - left);
    onPickX(minX + ratio * span);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!onPickX) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(event.currentTarget, event);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current || !onPickX) return;
    pick(event.currentTarget, event);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const left = 44;
    const right = width - 20;
    const top = 20;
    const bottom = height - 34;
    const samples = 400;
    let fMin = Number.POSITIVE_INFINITY;
    let fMax = Number.NEGATIVE_INFINITY;
    for (let i = 0; i <= samples; i += 1) {
      const value = preset.f(minX + (i / samples) * span);
      if (Number.isFinite(value)) {
        fMin = Math.min(fMin, value);
        fMax = Math.max(fMax, value);
      }
    }
    fMin = Math.min(fMin, preset.f(x));
    fMax = Math.max(fMax, preset.f(x));
    const pad = Math.max(0.5, (fMax - fMin) * 0.18);
    const low = fMin - pad;
    const high = fMax + pad;

    const xFor = (value: number) => left + ((value - minX) / span) * (right - left);
    const yFor = (value: number) =>
      bottom - ((value - low) / Math.max(1e-9, high - low)) * (bottom - top);

    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = top + (i / 4) * (bottom - top);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.moveTo(left, yFor(0));
    ctx.lineTo(right, yFor(0));
    ctx.moveTo(xFor(0), top);
    ctx.lineTo(xFor(0), bottom);
    ctx.stroke();

    ctx.strokeStyle = "rgba(163,230,53,0.95)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= samples; i += 1) {
      const value = minX + (i / samples) * span;
      const pointX = xFor(value);
      const pointY = yFor(preset.f(value));
      if (i === 0) ctx.moveTo(pointX, pointY);
      else ctx.lineTo(pointX, pointY);
    }
    ctx.stroke();

    if (showSecant) {
      ctx.strokeStyle = "rgba(244,114,182,0.9)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xFor(x - h), yFor(secant.at(x - h)));
      ctx.lineTo(xFor(x + h), yFor(secant.at(x + h)));
      ctx.stroke();
      ctx.setLineDash([]);
      for (const point of [x - h, x + h]) {
        ctx.fillStyle = "rgba(244,114,182,0.95)";
        ctx.beginPath();
        ctx.arc(xFor(point), yFor(preset.f(point)), 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = "rgba(34,211,238,0.95)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(xFor(x - span / 2), yFor(tangent.at(x - span / 2)));
    ctx.lineTo(xFor(x + span / 2), yFor(tangent.at(x + span / 2)));
    ctx.stroke();

    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(xFor(x), yFor(preset.f(x)), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`x = ${formatSlope(x)}`, left, height - 12);
    ctx.fillText(`slope ${formatSlope(tangent.slope)}`, left + 100, height - 12);
    ctx.fillText(`zoom ${2 ** zoom}×`, right - 70, height - 12);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 8}
      ariaLabel={`The curve ${preset.label} with a tangent at x = ${x} and slope ${tangent.slope}.`}
      description={`At x = ${x}, the tangent slope is ${tangent.slope}; the curve is ${preset.smooth ? "smooth" : "not smooth"} there. Drag along the curve to move the point.`}
      canvasClassName={onPickX ? "cursor-crosshair" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    />
  );
}

function ColdOpen() {
  const preset = useDerivative((s) => s.preset);
  const zoom = useDerivative((s) => s.zoom);
  const set = useDerivative((s) => s.set);
  const x = useDerivative((s) => s.x100) / 100;

  return (
    <Beat id="cold-open" n="01" name="Cold open" title="Zoom until it is straight.">
      <P>
        A curve looks curved because you are far away. Zoom in far enough and
        any smooth curve becomes indistinguishable from a line — and that line
        is the derivative.
      </P>
      <Panel className="flex flex-col gap-6">
        <PlotScene presetId={preset} x={x} h={0.5} zoom={zoom} showSecant={false} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="mono-label">zoom {2 ** zoom}×</span>
          <button type="button" className="btn btn-primary" onClick={() => set("zoom", Math.min(6, zoom + 1))}>
            Zoom in
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => set("zoom", 0)}>
            Reset zoom
          </button>
        </div>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const preset = useDerivative((s) => s.preset);
  const x = useDerivative((s) => s.x100) / 100;
  const h100 = useDerivative((s) => s.h100);
  const h = h100 / 100;
  const set = useDerivative((s) => s.set);
  const model = presetById(preset);
  const slope = secantThrough(model.f, x, h).slope;
  const tangent = model.derivative(x);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="A secant becomes a tangent.">
      <P>
        Two points on the curve define a secant. Slide them together and the
        secant settles into the tangent — the slope you cannot measure with only
        one point, but can approach.
      </P>
      <Panel className="flex flex-col gap-6">
        <PlotScene presetId={preset} x={x} h={h} zoom={1} showSecant onPickX={(next) => set("x100", Math.round(next * 100))} />
        <Slider
          label="Half-gap h"
          value={h100}
          min={1}
          max={200}
          onChange={(next) => set("h100", next)}
          format={(value) => (value / 100).toFixed(2)}
          accent="var(--a2)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="secant slope" value={formatSlope(slope)} note={`through x ± ${h.toFixed(2)}`} />
          <Stat label="true derivative" value={formatSlope(tangent)} note="the limit" />
          <Stat label="difference" value={formatSlope(Math.abs(slope - tangent))} note="shrinks with h" accent />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const preset = useDerivative((s) => s.preset);
  const x100 = useDerivative((s) => s.x100);
  const h100 = useDerivative((s) => s.h100);
  const set = useDerivative((s) => s.set);
  const model = presetById(preset);
  const x = x100 / 100;
  const h = h100 / 100;
  const numeric = numericDerivative(model.f, x, h);
  const exact = model.derivative(x);
  const local = localApproximation(model.f, model.derivative, x, h);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Choose a curve and a point.">
      <P>
        Pick a function, a point, and a gap. The central difference is the
        secant slope; the exact derivative is what the gap is shrinking toward.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`chip transition-colors hover:border-line-strong hover:text-ink ${preset === option.id ? "text-ink" : ""}`}
              onClick={() => set("preset", option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Position x" value={x100} min={Math.round(model.domain[0] * 100)} max={Math.round(model.domain[1] * 100)} onChange={(next) => set("x100", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
          <Slider label="Gap h" value={h100} min={1} max={200} onChange={(next) => set("h100", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="f(x)" value={formatSlope(model.f(x))} />
          <Stat label="central difference" value={formatSlope(numeric)} note="with your h" />
          <Stat label="exact f′(x)" value={formatSlope(exact)} note="the limit" accent />
          <Stat label="linear error" value={formatSlope(local.error)} note="tangent vs curve" />
        </StatGrid>
        <Readout>
          {model.tex} at x = {formatSlope(x)} · numeric {formatSlope(numeric)} · exact {formatSlope(exact)}
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useDerivative((s) => s.step);
  const set = useDerivative((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "f'(x)", name: "der" },
        { tex: "=" },
        { tex: "\\lim_{h \\to 0}", name: "lim" },
        { tex: "\\frac{f(x+h)-f(x)}{h}", name: "quotient" },
      ],
      note: "The derivative is a limit of secant slopes.",
    },
    {
      parts: [
        { tex: "f(x+h)", name: "approx" },
        { tex: "\\approx" },
        { tex: "f(x) + f'(x)h", name: "linear" },
      ],
      note: "Local linearity: the tangent is the best line nearby.",
    },
    {
      parts: [
        { tex: "f'(x)", name: "der" },
        { tex: "\\approx" },
        { tex: "\\frac{f(x+h)-f(x-h)}{2h}", name: "central" },
      ],
      note: "The symmetric difference has error O(h²).",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="The derivative is the limit of a secant.">
      <P>
        Every numerical derivative is an approximation with an error term. The
        central difference cancels the first-order term, which is why it is the
        default on this page.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Derivative definition"
          describeStep={(index) => ["Limit", "Linearisation", "Central difference"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const preset = useDerivative((s) => s.preset);
  const x = useDerivative((s) => s.x100) / 100;
  const h100 = useDerivative((s) => s.h100);
  const zoom = useDerivative((s) => s.zoom);
  const set = useDerivative((s) => s.set);
  const model = presetById(preset);
  const h = h100 / 100;
  const local = localApproximation(model.f, model.derivative, x, h);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The curve is a line if you are close enough.">
      <P>
        Zooming is not a metaphor. Across a small enough window, the difference
        between the curve and its tangent becomes smaller than the pixels — and
        the derivative is the slope of that line.
      </P>
      <Panel className="flex flex-col gap-6">
        <PlotScene presetId={preset} x={x} h={h} zoom={zoom} showSecant={false} onPickX={(next) => set("x100", Math.round(next * 100))} />
        <Slider label="Zoom" value={zoom} min={0} max={6} onChange={(next) => set("zoom", next)} format={(value) => `${2 ** value}×`} accent="var(--a1)" />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="window" value={`1 / ${2 ** zoom}`} note="of the domain" />
          <Stat label="linear error" value={formatSlope(local.error)} note="at your h" accent />
          <Stat label="slope" value={formatSlope(model.derivative(x))} note="unchanged by zoom" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  const kink = presetById("kink");
  const left = kink.derivative(-0.0001);
  const right = kink.derivative(0.0001);
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="A corner has no tangent.">
      <P>
        Not every curve is locally linear. At a corner, the left and right
        slopes disagree, so there is no single derivative. Numerically, tiny
        gaps also amplify floating-point noise.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="|x| left slope" value={formatSlope(left)} note="x < 0" />
          <Stat label="|x| right slope" value={formatSlope(right)} note="x > 0" accent />
          <Stat label="at x = 0" value="no derivative" note="the limits disagree" />
        </StatGrid>
        <Readout>
          Numerical differentiation is a subtraction of nearly equal numbers. At
          very small h, round-off can dominate the truncation error; choose h
          with the scale of the problem in mind.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not differentiate noisy data by finite differences without smoothing.
        If you have an analytic function, differentiate it symbolically or use
        automatic differentiation. A corner is a real failure, not a tolerance
        issue.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const preset = useDerivative((s) => s.preset);
  const x100 = useDerivative((s) => s.x100);
  const h100 = useDerivative((s) => s.h100);
  const zoom = useDerivative((s) => s.zoom);
  const secant = useDerivative((s) => s.secant);
  const set = useDerivative((s) => s.set);
  const reset = useDerivative((s) => s.reset);
  const model = presetById(preset);
  const x = x100 / 100;
  const h = h100 / 100;

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Choose a function, a point, a gap and a zoom. The slope is the one
        number that survives the shrink.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`chip transition-colors hover:border-line-strong hover:text-ink ${preset === option.id ? "text-ink" : ""}`}
                onClick={() => set("preset", option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <Segmented
            label="Secant"
            value={secant ? "show" : "hide"}
            options={[
              { value: "show", label: "Show secant" },
              { value: "hide", label: "Hide" },
            ]}
            onChange={(next) => set("secant", next === "show")}
          />
        </div>
        <PlotScene presetId={preset} x={x} h={h} zoom={zoom} showSecant={secant} onPickX={(next) => set("x100", Math.round(next * 100))} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="x" value={x100} min={Math.round(model.domain[0] * 100)} max={Math.round(model.domain[1] * 100)} onChange={(next) => set("x100", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
          <Slider label="h" value={h100} min={1} max={200} onChange={(next) => set("h100", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
        </div>
        <Slider label="Zoom" value={zoom} min={0} max={6} onChange={(next) => set("zoom", next)} format={(value) => `${2 ** value}×`} accent="var(--a1)" />
        <button type="button" className="btn btn-ghost self-start" onClick={reset}>
          Reset
        </button>
      </Panel>
    </Beat>
  );
}

export function DerivativeExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => derivativeStoreFromScene(scene));
  return (
    <DerivativeStoreProvider store={store}>
      <DerivativeUrlSync />
      <ExhibitShell slug="derivative">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="derivative" />
      </ExhibitShell>
    </DerivativeStoreProvider>
  );
}
