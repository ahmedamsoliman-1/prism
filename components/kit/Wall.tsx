"use client";

import type { PointerEvent } from "react";
import { trialDivisionSeconds } from "@/lib/math/rsa";
import { formatDuration } from "@/lib/utils";
import { Stage, canvasPoint } from "./Stage";

export interface WallProps {
  /** Current key size in decimal digits (the marker on the curve). */
  digits: number;
  /** Click anywhere on the chart to choose a size. */
  onPickDigits?: (digits: number) => void;
  ariaLabel: string;
  description?: string;
  className?: string;
}

const DIGIT_MIN = 2;
const DIGIT_MAX = 64;
const LOG_MIN = -8; // 10 ns
const LOG_MAX = 20; // ~3 trillion years

/** Human anchors for the logarithmic time axis. */
const REFERENCES = [
  { seconds: 1e-6, label: "1 µs" },
  { seconds: 1e-3, label: "1 ms" },
  { seconds: 1, label: "1 s" },
  { seconds: 86_400, label: "1 day" },
  { seconds: 3.15e7, label: "1 year" },
  { seconds: 3.15e10, label: "1k years" },
  { seconds: 4.3e17, label: "universe" },
];

const PADDING = { left: 58, right: 18, top: 18, bottom: 36 };

/**
 * The wall: how long factoring takes as the key grows. A log time axis, a
 * straight-ish rising line, and a marker you can drag. Scale, not benchmark.
 */
export function Wall({
  digits,
  onPickDigits,
  ariaLabel,
  description,
  className,
}: WallProps) {
  const draw = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => {
    const { left, right, top, bottom } = PADDING;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const xFor = (d: number) =>
      left + ((d - DIGIT_MIN) / (DIGIT_MAX - DIGIT_MIN)) * plotWidth;
    const yFor = (log: number) =>
      top + (1 - (log - LOG_MIN) / (LOG_MAX - LOG_MIN)) * plotHeight;

    // reference lines
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const reference of REFERENCES) {
      const log = Math.log10(reference.seconds);
      if (log < LOG_MIN || log > LOG_MAX) continue;
      const y = yFor(log);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(width - right, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(138,144,162,0.75)";
      ctx.fillText(reference.label, left - 10, y);
    }

    // axes
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, height - bottom);
    ctx.lineTo(width - right, height - bottom);
    ctx.stroke();

    // x labels
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(138,144,162,0.7)";
    for (const value of [2, 8, 16, 32, 48, 64]) {
      ctx.fillText(String(value), xFor(value), height - bottom + 14);
    }
    ctx.fillStyle = "rgba(91,97,114,0.9)";
    ctx.fillText("key size in digits", left + plotWidth / 2, height - 8);

    // the wall itself
    ctx.strokeStyle = "rgba(34,211,238,0.9)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    let started = false;
    for (let d = DIGIT_MIN; d <= DIGIT_MAX; d += 0.5) {
      const log = Math.log10(trialDivisionSeconds(d));
      if (log > LOG_MAX) break;
      const x = xFor(d);
      const y = yFor(log);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // marker
    const seconds = trialDivisionSeconds(digits);
    const log = Math.log10(seconds);
    const clamped = Math.min(LOG_MAX, Math.max(LOG_MIN, log));
    const x = xFor(Math.min(DIGIT_MAX, Math.max(DIGIT_MIN, digits)));
    const y = yFor(clamped);

    ctx.strokeStyle = "rgba(167,139,250,0.45)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, height - bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    const glow = ctx.createRadialGradient(x, y, 0, x, y, 16);
    glow.addColorStop(0, "rgba(167,139,250,0.5)");
    glow.addColorStop(1, "rgba(167,139,250,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a78bfa";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    // marker label
    const offChart = log > LOG_MAX;
    const label = `${digits} digits · ${
      offChart ? "past the top" : formatDuration(seconds)
    }`;
    ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = x > width - 200 ? "right" : "left";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(232,234,240,0.92)";
    ctx.fillText(
      label,
      x > width - 200 ? x - 8 : x + 8,
      Math.max(top + 12, y - 8),
    );
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!onPickDigits) return;
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const point = canvasPoint(canvas, event);
    const plotWidth = rect.width - PADDING.left - PADDING.right;
    if (point.x < PADDING.left || plotWidth <= 0) return;
    const ratio = (point.x - PADDING.left) / plotWidth;
    const clamped = Math.min(1, Math.max(0, ratio));
    onPickDigits(
      Math.round(DIGIT_MIN + clamped * (DIGIT_MAX - DIGIT_MIN)),
    );
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 9}
      ariaLabel={ariaLabel}
      description={description}
      className={className}
      canvasClassName={onPickDigits ? "cursor-crosshair" : undefined}
      onPointerDown={onPointerDown}
    />
  );
}
