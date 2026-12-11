"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { mod } from "@/lib/math/mod";
import { Stage, canvasPoint } from "./Stage";

export interface ClockMarker {
  value: number;
  label: string;
  color?: string;
}

export interface ClockProps {
  /** Size of the clock: positions are 0 … modulus-1. */
  modulus: number;
  /** Current position. */
  value: number;
  /** Values visited before `value`; drawn as faint chords. */
  trail?: readonly number[];
  /** Pinned labels on the ring, e.g. plaintext and ciphertext. */
  markers?: readonly ClockMarker[];
  /** Print every tick (0…modulus-1). Only sensible when modulus ≤ 24. */
  labelTicks?: boolean;
  /** Rotate the dot from its previous position to the new one. */
  animateSpin?: boolean;
  /** Drag the ring to choose a position (modulus ≤ 24 for legibility). */
  onPick?: (value: number) => void;
  ariaLabel: string;
  description?: string;
  className?: string;
}

const ACCENT = "#22d3ee";
const ACCENT_FAINT = "rgba(34,211,238,0.25)";
const INK_MUTED = "rgba(232,234,240,0.55)";

export function Clock({
  modulus,
  value,
  trail = [],
  markers = [],
  labelTicks = false,
  animateSpin = true,
  onPick,
  ariaLabel,
  description,
  className,
}: ClockProps) {
  const size = Math.max(2, Math.trunc(modulus));

  const prevRef = useRef(value);
  const spinRef = useRef<{ from: number; to: number; start: number } | null>(
    null,
  );
  const [spinning, setSpinning] = useState(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    const previous = prevRef.current;
    prevRef.current = value;

    if (!animateSpin || previous === value) return;

    spinRef.current = {
      from: previous,
      to: value,
      start: performance.now(),
    };
    setSpinning(true);
    const timer = window.setTimeout(() => setSpinning(false), 780);
    return () => window.clearTimeout(timer);
  }, [value, animateSpin]);

  const angleFor = (position: number) =>
    -Math.PI / 2 + (mod(position, size) / size) * Math.PI * 2;

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.38;

    // ring
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // ticks
    const tickCount = Math.min(size, 120);
    const step = size / tickCount;
    for (let i = 0; i < tickCount; i++) {
      const position = i * step;
      const angle = angleFor(position);
      const inner = radius - (size <= 24 ? 9 : 4);
      ctx.strokeStyle =
        size <= 24 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(angle) * inner,
        cy + Math.sin(angle) * inner,
      );
      ctx.lineTo(
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius,
      );
      ctx.stroke();

      if (labelTicks && size <= 24) {
        ctx.fillStyle = INK_MUTED;
        ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          String(Math.round(position)),
          cx + Math.cos(angle) * (radius - 23),
          cy + Math.sin(angle) * (radius - 23),
        );
      }
    }

    // trail chords
    const visited = [...trail, value];
    if (trail.length > 0) {
      ctx.strokeStyle = ACCENT_FAINT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      visited.forEach((point, index) => {
        const angle = angleFor(point);
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    for (const point of trail) {
      const angle = angleFor(point);
      ctx.fillStyle = "rgba(34,211,238,0.45)";
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius,
        2.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    // pinned markers
    for (const marker of markers) {
      const angle = angleFor(marker.value);
      const mx = cx + Math.cos(angle) * radius;
      const my = cy + Math.sin(angle) * radius;
      ctx.fillStyle = marker.color ?? "#a78bfa";
      ctx.beginPath();
      ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      ctx.fill();

      const lx = cx + Math.cos(angle) * (radius + 17);
      const ly = cy + Math.sin(angle) * (radius + 17);
      ctx.fillStyle = "rgba(232,234,240,0.75)";
      ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(marker.label, lx, ly);
    }

    // rotor position (animated when the value changes)
    let position = value;
    const spin = spinRef.current;
    if (spin) {
      const progress = Math.min(1, (performance.now() - spin.start) / 700);
      const eased = 1 - (1 - progress) ** 3;
      position = spin.from + mod(spin.to - spin.from, size) * eased;
      if (progress >= 1) spinRef.current = null;
    }

    const angle = -Math.PI / 2 + (position / size) * Math.PI * 2;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;

    const glow = ctx.createRadialGradient(px, py, 0, px, py, 20);
    glow.addColorStop(0, "rgba(34,211,238,0.5)");
    glow.addColorStop(1, "rgba(34,211,238,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ACCENT;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(5,6,10,0.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.stroke();
  };

  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!onPick) return;
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const point = canvasPoint(canvas, event);
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = point.x - cx;
    const dy = point.y - cy;
    const radius = Math.min(rect.width, rect.height) * 0.38;
    const distance = Math.hypot(dx, dy);
    if (distance < radius * 0.5 || distance > radius * 1.25) return;

    const angle = Math.atan2(dy, dx) + Math.PI / 2;
    const normalized = mod(angle, Math.PI * 2) / (Math.PI * 2);
    onPick(mod(Math.round(normalized * size), size));
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!onPick) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(event);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    pick(event);
  };

  const stopDrag = () => {
    draggingRef.current = false;
  };

  return (
    <Stage
      draw={draw}
      aspect={1}
      animate={spinning}
      ariaLabel={ariaLabel}
      description={description}
      className={className}
      canvasClassName={onPick ? "cursor-crosshair" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    />
  );
}
