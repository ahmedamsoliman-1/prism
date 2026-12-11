/**
 * Local linearity and the derivative. Pure, no React.
 *
 * The derivative is the limit of a secant slope as the gap shrinks. A smooth
 * function is well approximated by its tangent over a small enough window —
 * that is the whole trick, and the zoom beat makes it visible.
 */

export type RealFn = (x: number) => number;

export interface Preset {
  id: string;
  label: string;
  tex: string;
  f: RealFn;
  derivative: RealFn;
  /** Domain shown by default. */
  domain: [number, number];
  /** A good default point to inspect. */
  x0: number;
  smooth: boolean;
}

const CUBIC: Preset = {
  id: "cubic",
  label: "x³ − 3x",
  tex: "x^3 - 3x",
  f: (x) => x ** 3 - 3 * x,
  derivative: (x) => 3 * x ** 2 - 3,
  domain: [-2.4, 2.4],
  x0: 1,
  smooth: true,
};

const SINE: Preset = {
  id: "sine",
  label: "sin x",
  tex: "\\sin x",
  f: Math.sin,
  derivative: Math.cos,
  domain: [-6, 6],
  x0: 1,
  smooth: true,
};

const EXP: Preset = {
  id: "exp",
  label: "e^(x/2)",
  tex: "e^{x/2}",
  f: (x) => Math.exp(x / 2),
  derivative: (x) => 0.5 * Math.exp(x / 2),
  domain: [-3, 3],
  x0: 0,
  smooth: true,
};

const KINK: Preset = {
  id: "kink",
  label: "|x|",
  tex: "|x|",
  f: Math.abs,
  derivative: (x) => (x > 0 ? 1 : x < 0 ? -1 : 0),
  domain: [-3, 3],
  x0: 0,
  smooth: false,
};

export const PRESETS: readonly Preset[] = [CUBIC, SINE, EXP, KINK];

export function presetById(id: string): Preset {
  return PRESETS.find((preset) => preset.id === id) ?? CUBIC;
}

/** Central difference: the derivative without calculus. */
export function numericDerivative(
  f: RealFn,
  x: number,
  h: number,
): number {
  const step = Math.max(1e-9, Math.abs(h));
  return (f(x + step) - f(x - step)) / (2 * step);
}

/** One-sided slopes, to show where a corner has no derivative. */
export function oneSidedSlopes(
  f: RealFn,
  x: number,
  h = 1e-4,
): { left: number; right: number } {
  const step = Math.max(1e-9, Math.abs(h));
  return {
    left: (f(x) - f(x - step)) / step,
    right: (f(x + step) - f(x)) / step,
  };
}

/** Slope of the line through (a, f(a)) and (b, f(b)). */
export function secantSlope(f: RealFn, a: number, b: number): number {
  if (a === b) return numericDerivative(f, a, 1e-6);
  return (f(b) - f(a)) / (b - a);
}

export interface Line {
  slope: number;
  intercept: number;
  at: (x: number) => number;
}

/** The tangent line at x. */
export function tangentLine(f: RealFn, derivative: RealFn, x: number): Line {
  const slope = derivative(x);
  const intercept = f(x) - slope * x;
  return {
    slope,
    intercept,
    at: (point) => slope * point + intercept,
  };
}

/** Slope and intercept of the secant through x ± span. */
export function secantThrough(
  f: RealFn,
  x: number,
  span: number,
): Line {
  const width = Math.max(1e-9, Math.abs(span));
  const a = x - width;
  const b = x + width;
  const slope = secantSlope(f, a, b);
  const intercept = f(a) - slope * a;
  return {
    slope,
    intercept,
    at: (point) => slope * point + intercept,
  };
}

export interface LocalApproximation {
  exact: number;
  linear: number;
  error: number;
  relativeError: number;
}

/** Compare f(x + h) with the tangent's prediction. */
export function localApproximation(
  f: RealFn,
  derivative: RealFn,
  x: number,
  h: number,
): LocalApproximation {
  const exact = f(x + h);
  const linear = f(x) + derivative(x) * h;
  const error = Math.abs(exact - linear);
  const scale = Math.max(1, Math.abs(exact));
  return { exact, linear, error, relativeError: error / scale };
}

/** A zoom window: centered at `center`, width `span`, divided by `factor`. */
export function zoomWindow(
  center: number,
  span: number,
  factor: number,
): { min: number; max: number; span: number } {
  const next = Math.max(1e-6, Math.abs(span) / Math.max(1, Math.abs(factor)));
  return { min: center - next / 2, max: center + next / 2, span: next };
}

/** A short slope string: "24.0", "−0.50". */
export function formatSlope(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 100) / 100;
  if (Object.is(rounded, -0)) return "0";
  return String(rounded);
}
