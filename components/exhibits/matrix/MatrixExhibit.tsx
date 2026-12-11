"use client";

import { useRef, useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { canvasPoint, Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  apply,
  areaScale,
  basisImages,
  cssMatrix,
  describe,
  determinant,
  formatNumber,
  inverse,
  type Mat2,
} from "@/lib/math/matrix";
import { MatrixStoreProvider, MatrixUrlSync, matrixStoreFromScene, useMatrix } from "./store";

const PRESETS: Array<{
  id: string;
  label: string;
  matrix: Mat2;
}> = [
  { id: "identity", label: "Identity", matrix: { a: 1, b: 0, c: 0, d: 1 } },
  { id: "rotate", label: "Rotate 30°", matrix: { a: 0.87, b: 0.5, c: -0.5, d: 0.87 } },
  { id: "scale", label: "Scale 1.6, 0.7", matrix: { a: 1.6, b: 0, c: 0, d: 0.7 } },
  { id: "shear", label: "Shear", matrix: { a: 1, b: 0.6, c: 0.4, d: 1 } },
  { id: "flip", label: "Flip y", matrix: { a: 1, b: 0, c: 0, d: -1 } },
];

function PlaneScene({
  matrix,
  show,
  onChange,
}: {
  matrix: Mat2;
  show: string;
  onChange?: (matrix: Mat2) => void;
}) {
  const dragRef = useRef<"e1" | "e2" | null>(null);

  const toMath = (
    canvas: HTMLCanvasElement,
    event: { clientX: number; clientY: number },
  ) => {
    const point = canvasPoint(canvas, event);
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / 6;
    return {
      x: (point.x - rect.width / 2) / scale,
      y: (rect.height / 2 - point.y) / scale,
    };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!onChange) return;
    const canvas = event.currentTarget;
    const point = canvasPoint(canvas, event);
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / 6;
    const basis = basisImages(matrix);
    const e1 = { x: rect.width / 2 + basis.e1.x * scale, y: rect.height / 2 - basis.e1.y * scale };
    const e2 = { x: rect.width / 2 + basis.e2.x * scale, y: rect.height / 2 - basis.e2.y * scale };
    const d1 = Math.hypot(point.x - e1.x, point.y - e1.y);
    const d2 = Math.hypot(point.x - e2.x, point.y - e2.y);
    if (Math.min(d1, d2) > 26) return;
    dragRef.current = d1 <= d2 ? "e1" : "e2";
    canvas.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !onChange) return;
    const point = toMath(event.currentTarget, event);
    const x = Math.max(-2.5, Math.min(2.5, point.x));
    const y = Math.max(-2.5, Math.min(2.5, point.y));
    onChange(
      dragRef.current === "e1"
        ? { a: x, b: y, c: matrix.c, d: matrix.d }
        : { a: matrix.a, b: matrix.b, c: x, d: y },
    );
  };

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) / 6;
    const toScreen = (x: number, y: number) => ({
      x: cx + x * scale,
      y: cy - y * scale,
    });

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i += 1) {
      const verticalA = toScreen(i, -3);
      const verticalB = toScreen(i, 3);
      ctx.beginPath();
      ctx.moveTo(verticalA.x, verticalA.y);
      ctx.lineTo(verticalB.x, verticalB.y);
      ctx.stroke();
      const horizontalA = toScreen(-3, i);
      const horizontalB = toScreen(3, i);
      ctx.beginPath();
      ctx.moveTo(horizontalA.x, horizontalA.y);
      ctx.lineTo(horizontalB.x, horizontalB.y);
      ctx.stroke();
    }

    if (show === "grid") {
      ctx.strokeStyle = "rgba(163,230,53,0.22)";
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i += 1) {
        for (const constant of [-3, 3]) {
          const a1 = apply(matrix, { x: constant, y: i });
          const a2 = apply(matrix, { x: constant, y: i + 1 });
          const p1 = toScreen(a1.x, a1.y);
          const p2 = toScreen(a2.x, a2.y);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();

          const b1 = apply(matrix, { x: i, y: constant });
          const b2 = apply(matrix, { x: i + 1, y: constant });
          const q1 = toScreen(b1.x, b1.y);
          const q2 = toScreen(b2.x, b2.y);
          ctx.beginPath();
          ctx.moveTo(q1.x, q1.y);
          ctx.lineTo(q2.x, q2.y);
          ctx.stroke();
        }
      }
    }

    const basis = basisImages(matrix);
    const corners = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ].map((point) => {
      const image = apply(matrix, point);
      return toScreen(image.x, image.y);
    });

    ctx.beginPath();
    corners.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(163,230,53,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(163,230,53,0.85)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const origin = toScreen(0, 0);
    const e1 = toScreen(basis.e1.x, basis.e1.y);
    const e2 = toScreen(basis.e2.x, basis.e2.y);
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(e1.x, e1.y);
    ctx.stroke();
    ctx.strokeStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(e2.x, e2.y);
    ctx.stroke();

    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.arc(e1.x, e1.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(e2.x, e2.y, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(163,230,53,0.95)";
    ctx.fillText(`e1 -> (${formatNumber(basis.e1.x)}, ${formatNumber(basis.e1.y)})`, e1.x + 8, e1.y - 8);
    ctx.fillStyle = "rgba(34,211,238,0.95)";
    ctx.fillText(`e2 -> (${formatNumber(basis.e2.x)}, ${formatNumber(basis.e2.y)})`, e2.x + 8, e2.y + 16);
    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.fillText(`area ×${formatNumber(areaScale(matrix))}`, 16, 20);
  };

  return (
    <Stage
      draw={draw}
      aspect={1.15}
      ariaLabel={`The unit square transformed by matrix(${formatNumber(matrix.a)}, ${formatNumber(matrix.b)}, ${formatNumber(matrix.c)}, ${formatNumber(matrix.d)}).`}
      description={`The first basis vector lands at (${basisImages(matrix).e1.x}, ${basisImages(matrix).e1.y}); the area scale is ${areaScale(matrix)}. Drag either basis arrow to change the map.`}
      canvasClassName={onChange ? "cursor-crosshair" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    />
  );
}

function ColdOpen() {
  const a = useMatrix((s) => s.a) / 100;
  const b = useMatrix((s) => s.b) / 100;
  const c = useMatrix((s) => s.c) / 100;
  const d = useMatrix((s) => s.d) / 100;
  const set = useMatrix((s) => s.set);
  const matrix = { a, b, c, d };
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="Six numbers move every point.">
      <P>
        A CSS transform is a machine that takes every point in the plane and
        moves it by the same rule. The rule is a 2×2 matrix plus a translation.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
          <PlaneScene
            matrix={matrix}
            show="grid"
            onChange={(next) => {
              set("a", Math.round(next.a * 100));
              set("b", Math.round(next.b * 100));
              set("c", Math.round(next.c * 100));
              set("d", Math.round(next.d * 100));
              set("preset", "custom");
            }}
          />
          <div className="flex flex-col gap-4">
            <p className="break-all font-mono text-sm text-ink">
              {cssMatrix(matrix)}
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="chip transition-colors hover:border-line-strong hover:text-ink"
                  onClick={() => {
                    set("a", Math.round(preset.matrix.a * 100));
                    set("b", Math.round(preset.matrix.b * 100));
                    set("c", Math.round(preset.matrix.c * 100));
                    set("d", Math.round(preset.matrix.d * 100));
                    set("preset", preset.id);
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const a = useMatrix((s) => s.a) / 100;
  const b = useMatrix((s) => s.b) / 100;
  const c = useMatrix((s) => s.c) / 100;
  const d = useMatrix((s) => s.d) / 100;
  const show = useMatrix((s) => s.show);
  const set = useMatrix((s) => s.set);
  const matrix = { a, b, c, d };

  return (
    <Beat id="intuition" n="02" name="Intuition" title="The basis vectors carry the map.">
      <P>
        You do not need to move every point separately. Move the two basis
        vectors, and linearity moves everything else: the image of{" "}
        <Num>(x, y)</Num> is <Num>x·e1 + y·e2</Num>.
      </P>
      <Panel className="flex flex-col gap-6">
        <Segmented
          label="Show"
          value={show}
          options={[
            { value: "grid", label: "Transformed grid" },
            { value: "unit", label: "Unit square only" },
          ]}
          onChange={(next) => set("show", next)}
        />
        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
          <PlaneScene matrix={matrix} show={show} onChange={(next) => {
            set("a", Math.round(next.a * 100));
            set("b", Math.round(next.b * 100));
            set("c", Math.round(next.c * 100));
            set("d", Math.round(next.d * 100));
            set("preset", "custom");
          }} />
          <div className="flex flex-col gap-5">
            <Slider label="a (e1.x)" value={Math.round(a * 100)} min={-250} max={250} onChange={(next) => set("a", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
            <Slider label="b (e1.y)" value={Math.round(b * 100)} min={-250} max={250} onChange={(next) => set("b", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
          </div>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="e1 lands" value={`(${formatNumber(a)}, ${formatNumber(b)})`} />
          <Stat label="e2 lands" value={`(${formatNumber(c)}, ${formatNumber(d)})`} />
          <Stat label="area scale" value={formatNumber(areaScale(matrix))} accent />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const a = useMatrix((s) => s.a);
  const b = useMatrix((s) => s.b);
  const c = useMatrix((s) => s.c);
  const d = useMatrix((s) => s.d);
  const set = useMatrix((s) => s.set);
  const matrix = { a: a / 100, b: b / 100, c: c / 100, d: d / 100 };
  const back = inverse(matrix);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Four sliders, one machine.">
      <P>
        Drag any entry. The basis vectors and the unit square update together.
        The determinant tells you whether the map preserves, expands or collapses
        area.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="a (e1.x)" value={a} min={-250} max={250} onChange={(next) => set("a", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
          <Slider label="b (e1.y)" value={b} min={-250} max={250} onChange={(next) => set("b", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
          <Slider label="c (e2.x)" value={c} min={-250} max={250} onChange={(next) => set("c", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
          <Slider label="d (e2.y)" value={d} min={-250} max={250} onChange={(next) => set("d", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="determinant" value={formatNumber(determinant(matrix))} note="area scale" accent />
          <Stat label="area" value={formatNumber(areaScale(matrix))} note="unsigned" />
          <Stat label="map" value={describe(matrix)} note="geometry" />
          <Stat label="inverse" value={back ? "exists" : "none"} note={back ? "‖M⁻¹‖" : "singular"} />
        </StatGrid>
        <Readout>{cssMatrix(matrix)}</Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useMatrix((s) => s.step);
  const set = useMatrix((s) => s.set);
  const a = useMatrix((s) => s.a) / 100;
  const b = useMatrix((s) => s.b) / 100;
  const c = useMatrix((s) => s.c) / 100;
  const d = useMatrix((s) => s.d) / 100;

  const steps = [
    {
      parts: [
        { tex: "\\begin{pmatrix}x'\\\\y'\\end{pmatrix}", name: "out" },
        { tex: "=" },
        { tex: "\\begin{pmatrix}a&c\\\\b&d\\end{pmatrix}", name: "m" },
        { tex: "\\begin{pmatrix}x\\\\y\\end{pmatrix}", name: "in" },
      ],
      note: "A linear map is matrix times vector.",
    },
    {
      parts: [
        { tex: "e_1", name: "e1" },
        { tex: "\\mapsto" },
        { tex: `\\begin{pmatrix}${a}\\\\${b}\\end{pmatrix}`, name: "col1" },
        { tex: "\\quad" },
        { tex: "e_2", name: "e2" },
        { tex: "\\mapsto" },
        { tex: `\\begin{pmatrix}${c}\\\\${d}\\end{pmatrix}`, name: "col2" },
      ],
      note: "The columns are where the basis lands.",
    },
    {
      parts: [
        { tex: "\\det M", name: "det" },
        { tex: "=" },
        { tex: `${formatNumber(a)} \\cdot ${formatNumber(d)} - ${formatNumber(b)} \\cdot ${formatNumber(c)}` },
        { tex: `= ${formatNumber(determinant({ a, b, c, d }))}` },
      ],
      note: "The determinant is the signed area factor.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="A matrix is where the basis lands.">
      <P>
        Every column is the image of one basis vector. Once you know those two
        arrows, the whole plane is determined.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Linear map"
          describeStep={(index) => ["Matrix times vector", "Basis columns", "Determinant"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const a = useMatrix((s) => s.a) / 100;
  const b = useMatrix((s) => s.b) / 100;
  const c = useMatrix((s) => s.c) / 100;
  const d = useMatrix((s) => s.d) / 100;
  const set = useMatrix((s) => s.set);
  const matrix = { a, b, c, d };
  const det = determinant(matrix);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The determinant is the area.">
      <P>
        The unit square has area 1. Its image is a parallelogram whose area is{" "}
        <Num>|ad − bc|</Num>. A zero determinant flattens the plane onto a line;
        the map has no inverse.
      </P>
      <Panel className="flex flex-col gap-6">
        <PlaneScene
          matrix={matrix}
          show="grid"
          onChange={(next) => {
            set("a", Math.round(next.a * 100));
            set("b", Math.round(next.b * 100));
            set("c", Math.round(next.c * 100));
            set("d", Math.round(next.d * 100));
            set("preset", "custom");
          }}
        />
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="chip transition-colors hover:border-line-strong hover:text-ink"
              onClick={() => {
                set("a", Math.round(preset.matrix.a * 100));
                set("b", Math.round(preset.matrix.b * 100));
                set("c", Math.round(preset.matrix.c * 100));
                set("d", Math.round(preset.matrix.d * 100));
              }}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            className="chip transition-colors hover:border-line-strong hover:text-ink"
            onClick={() => {
              set("a", 100); set("b", 100); set("c", 100); set("d", 100);
            }}
          >
            Collapse
          </button>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="determinant" value={formatNumber(det)} note="signed area" accent />
          <Stat label="area" value={formatNumber(Math.abs(det))} note="unit square image" />
          <Stat label="inverse" value={Math.abs(det) < 1e-9 ? "none" : "yes"} note="scales by 1/det" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="A collapsed map cannot be undone.">
      <P>
        If the determinant is zero, different inputs map to the same output and
        the transform loses information. CSS still draws it; there is simply no
        inverse transform.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="det = 0" value="collapses" note="onto a line or point" />
          <Stat label="CSS matrix" value="no inverse" note="cannot undo" />
          <Stat label="order matters" value="M₁M₂ ≠ M₂M₁" note="rotations excepted" accent />
        </StatGrid>
        <Readout>
          CSS applies transforms left to right in the property value; the matrix
          you see is the composition. If you need the inverse, compute it — and
          refuse when the determinant is zero.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not assume a transform is invertible. Check the determinant before
        inverting; a nearly singular matrix amplifies noise. And remember that
        CSS transforms do not affect layout — the box you see is not the box
        the document flow uses.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const a = useMatrix((s) => s.a);
  const b = useMatrix((s) => s.b);
  const c = useMatrix((s) => s.c);
  const d = useMatrix((s) => s.d);
  const show = useMatrix((s) => s.show);
  const set = useMatrix((s) => s.set);
  const reset = useMatrix((s) => s.reset);
  const matrix = { a: a / 100, b: b / 100, c: c / 100, d: d / 100 };

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Build any linear map. Watch the basis vectors, the grid and the area
        respond together.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Show"
            value={show}
            options={[
              { value: "grid", label: "Grid" },
              { value: "unit", label: "Unit square" },
            ]}
            onChange={(next) => set("show", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
          <PlaneScene matrix={matrix} show={show} onChange={(next) => {
            set("a", Math.round(next.a * 100));
            set("b", Math.round(next.b * 100));
            set("c", Math.round(next.c * 100));
            set("d", Math.round(next.d * 100));
            set("preset", "custom");
          }} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="a" value={a} min={-250} max={250} onChange={(next) => set("a", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
            <Slider label="b" value={b} min={-250} max={250} onChange={(next) => set("b", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
            <Slider label="c" value={c} min={-250} max={250} onChange={(next) => set("c", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a2)" />
            <Slider label="d" value={d} min={-250} max={250} onChange={(next) => set("d", next)} format={(value) => (value / 100).toFixed(2)} accent="var(--a1)" />
          </div>
        </div>
        <Readout>{cssMatrix(matrix)} · det {formatNumber(determinant(matrix))}</Readout>
      </Panel>
    </Beat>
  );
}

export function MatrixExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => matrixStoreFromScene(scene));
  return (
    <MatrixStoreProvider store={store}>
      <MatrixUrlSync />
      <ExhibitShell slug="matrix">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="matrix" />
      </ExhibitShell>
    </MatrixStoreProvider>
  );
}
