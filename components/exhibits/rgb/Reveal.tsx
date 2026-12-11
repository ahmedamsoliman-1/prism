"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Segmented } from "@/components/kit/Segmented";
import { Stage, canvasPoint } from "@/components/kit/Stage";
import {
  addChannels,
  clamp,
  multiplyChannels,
  rgbToHex,
  type Rgb,
} from "@/lib/math/color";
import { useRgbStore } from "./store";

const ASPECT = 16 / 10;
/** Disc radius as a fraction of the frame's short side. */
const RADIUS = 0.26;

const DISCS = [
  { label: "R", css: "rgb(255, 0, 0)", rgb: { r: 255, g: 0, b: 0 } as Rgb },
  { label: "G", css: "rgb(0, 255, 0)", rgb: { r: 0, g: 255, b: 0 } as Rgb },
  { label: "B", css: "rgb(0, 0, 255)", rgb: { r: 0, g: 0, b: 255 } as Rgb },
] as const;

const DISC_KEYS = [
  ["rx", "ry"],
  ["gx", "gy"],
  ["bx", "by"],
] as const;

/** Centre distance between two discs, normalised by the frame width. */
function discDistance(
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const dx = (a.x - b.x) / 100;
  const dy = (a.y - b.y) / 100 / ASPECT;
  return Math.hypot(dx, dy);
}

/** "rgb(255, 0, 0)" -> "rgba(255, 0, 0, 0.95)". */
function withAlpha(css: string, alpha: number): string {
  return css.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
}

export function Reveal() {
  const bg = useRgbStore((s) => s.bg);
  const set = useRgbStore((s) => s.set);
  const rx = useRgbStore((s) => s.rx);
  const ry = useRgbStore((s) => s.ry);
  const gx = useRgbStore((s) => s.gx);
  const gy = useRgbStore((s) => s.gy);
  const bx = useRgbStore((s) => s.bx);
  const by = useRgbStore((s) => s.by);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<number | null>(null);
  const [selected, setSelected] = useState(0);

  const positions = [
    { x: rx, y: ry },
    { x: gx, y: gy },
    { x: bx, y: by },
  ];
  const additive = bg === "black";
  const radiusNorm = RADIUS / ASPECT; // normalised by width

  const draw = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => {
    const dark = bg === "black";
    ctx.fillStyle = dark ? "#05060a" : "#f3efe6";
    ctx.fillRect(0, 0, width, height);

    const radius = RADIUS * Math.min(width, height);
    ctx.globalCompositeOperation = dark ? "lighter" : "multiply";

    DISCS.forEach((disc, index) => {
      const position = positions[index]!;
      const cx = (position.x / 100) * width;
      const cy = (position.y / 100) * height;

      if (dark) {
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, withAlpha(disc.css, 0.95));
        gradient.addColorStop(0.7, withAlpha(disc.css, 0.8));
        gradient.addColorStop(1, withAlpha(disc.css, 0));
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = disc.css;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      if (index === selected) {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = dark ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.5)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalCompositeOperation = dark ? "lighter" : "multiply";
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = dark ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.55)";
      ctx.font = "500 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillText(disc.label, cx, cy + 4);
      ctx.globalCompositeOperation = dark ? "lighter" : "multiply";
    });

    ctx.globalCompositeOperation = "source-over";
  };

  const pickDisc = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const point = canvasPoint(canvas, { clientX, clientY });
    const width = rect.width;
    const height = rect.height;
    const radius = RADIUS * Math.min(width, height);

    let nearest: number | null = null;
    let nearestDistance = Infinity;
    DISCS.forEach((_, index) => {
      const position = positions[index]!;
      const cx = (position.x / 100) * width;
      const cy = (position.y / 100) * height;
      const distance = Math.hypot(point.x - cx, point.y - cy);
      if (distance < radius * 1.15 && distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    return nearest;
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const picked = pickDisc(event.clientX, event.clientY);
    if (picked === null) return;
    dragRef.current = picked;
    setSelected(picked);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const dragging = dragRef.current;
    if (dragging === null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = canvasPoint(canvas, event);
    const [xKey, yKey] = DISC_KEYS[dragging]!;
    set(xKey, Math.round(clamp((point.x / rect.width) * 100, 4, 96)));
    set(yKey, Math.round(clamp((point.y / rect.height) * 100, 4, 96)));
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? 5 : 1;
    const dx =
      event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0;
    const dy =
      event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0;
    if (dx === 0 && dy === 0) return;
    event.preventDefault();
    const [xKey, yKey] = DISC_KEYS[selected]!;
    set(xKey, Math.round(clamp(positions[selected]!.x + dx, 4, 96)));
    set(yKey, Math.round(clamp(positions[selected]!.y + dy, 4, 96)));
  };

  const scatter = () => {
    DISC_KEYS.forEach(([xKey, yKey]) => {
      set(xKey, Math.round(10 + Math.random() * 80));
      set(yKey, Math.round(10 + Math.random() * 80));
    });
  };

  // Text fallback: which discs overlap, and what light makes there.
  const overlaps: string[] = [];
  for (let i = 0; i < DISCS.length; i++) {
    for (let j = i + 1; j < DISCS.length; j++) {
      const a = positions[i]!;
      const b = positions[j]!;
      if (discDistance(a, b) < 2 * radiusNorm) {
        const result = additive
          ? addChannels(DISCS[i]!.rgb, DISCS[j]!.rgb)
          : multiplyChannels(DISCS[i]!.rgb, DISCS[j]!.rgb);
        overlaps.push(
          `${DISCS[i]!.label} + ${DISCS[j]!.label} → ${rgbToHex(result)}`,
        );
      }
    }
  }
  const allThree =
    discDistance(positions[0]!, positions[1]!) < 2 * radiusNorm &&
    discDistance(positions[1]!, positions[2]!) < 2 * radiusNorm &&
    discDistance(positions[0]!, positions[2]!) < 2 * radiusNorm;
  if (allThree) {
    const triple = DISCS.reduce<Rgb>(
      (acc, disc) =>
        additive ? addChannels(acc, disc.rgb) : multiplyChannels(acc, disc.rgb),
      additive ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 },
    );
    overlaps.push(`all three → ${rgbToHex(triple)}`);
  }

  return (
    <Beat
      id="reveal"
      n="05"
      name="The reveal"
      title="Light adds. Ink subtracts."
    >
      <P>
        Same three numbers, opposite behaviour. On black, the discs are light:
        where they overlap, light adds. On paper, the same discs are filters:
        each one removes light. Drag them together.
      </P>

      <Panel className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Backdrop"
            value={bg}
            options={[
              { value: "black", label: "On black — light" },
              { value: "white", label: "On white — ink" },
            ]}
            onChange={(next) => set("bg", next)}
          />
          <div className="flex items-center gap-3">
            <Segmented
              label="Selected disc"
              value={String(selected)}
              options={[
                { value: "0", label: "Move R" },
                { value: "1", label: "Move G" },
                { value: "2", label: "Move B" },
              ]}
              onChange={(next) => setSelected(Number(next))}
            />
            <button type="button" className="btn btn-ghost" onClick={scatter}>
              Scatter
            </button>
          </div>
        </div>

        <Stage
          draw={draw}
          aspect={ASPECT}
          ariaLabel={`Three ${additive ? "lights" : "filters"} — R, G and B — on ${
            additive ? "black" : "white"
          }. ${additive ? "Overlapping light adds." : "Overlapping filters subtract."}`}
          description={`Disc positions: R at ${rx},${ry}. G at ${gx},${gy}. B at ${bx},${by}. ${
            overlaps.length > 0
              ? `Overlaps: ${overlaps.join("; ")}.`
              : "No overlaps."
          } Use the arrow keys to move the selected disc.`}
          canvasRef={canvasRef}
          canvasTabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
        />

        <div
          aria-live="polite"
          className="font-mono text-[11px] leading-5 text-faint"
        >
          {overlaps.length > 0
            ? `${additive ? "light adds" : "ink subtracts"}: ${overlaps.join("  ·  ")}`
            : "no overlaps — drag two discs together"}
        </div>
      </Panel>

      <Note>
        Your screen is a dark glass: it adds light (red + green really does
        make yellow). This page is white paper: ink subtracts. Both are the
        same three numbers with opposite rules.
      </Note>
    </Beat>
  );
}
