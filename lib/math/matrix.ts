/**
 * 2×2 linear maps in CSS order. Pure, no React.
 *
 * CSS `matrix(a, b, c, d, e, f)` maps
 *   (x, y) -> (a·x + c·y + e, b·x + d·y + f)
 * so the first basis vector lands at (a, b) and the second at (c, d).
 * The determinant is the signed area scale factor.
 */

export interface Vec2 {
  x: number;
  y: number;
}

export interface Mat2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

export const IDENTITY: Mat2 = { a: 1, b: 0, c: 0, d: 1 };

export function apply(matrix: Mat2, vector: Vec2): Vec2 {
  return {
    x: matrix.a * vector.x + matrix.c * vector.y,
    y: matrix.b * vector.x + matrix.d * vector.y,
  };
}

/** The images of the two basis vectors. */
export function basisImages(matrix: Mat2): { e1: Vec2; e2: Vec2 } {
  return {
    e1: { x: matrix.a, y: matrix.b },
    e2: { x: matrix.c, y: matrix.d },
  };
}

export function determinant(matrix: Mat2): number {
  return matrix.a * matrix.d - matrix.b * matrix.c;
}

export function isSingular(matrix: Mat2): boolean {
  return Math.abs(determinant(matrix)) < 1e-12;
}

/** Matrix product: apply `right` first, then `left`. */
export function multiply(left: Mat2, right: Mat2): Mat2 {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
  };
}

/** Inverse, or null when the map collapses the plane. */
export function inverse(matrix: Mat2): Mat2 | null {
  const det = determinant(matrix);
  if (Math.abs(det) < 1e-12) return null;
  return {
    a: matrix.d / det,
    b: -matrix.b / det,
    c: -matrix.c / det,
    d: matrix.a / det,
  };
}

export function rotation(degrees: number): Mat2 {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { a: cos, b: sin, c: -sin, d: cos };
}

export function scale(sx: number, sy: number): Mat2 {
  return { a: sx, b: 0, c: 0, d: sy };
}

/** Shear: x' = x + kx·y, y' = y + ky·x. */
export function shear(kx: number, ky: number): Mat2 {
  return { a: 1, b: ky, c: kx, d: 1 };
}

/** The area of the image of the unit square (always non-negative). */
export function areaScale(matrix: Mat2): number {
  return Math.abs(determinant(matrix));
}

/** The six-number CSS string, with zero translation. */
export function cssMatrix(matrix: Mat2, tx = 0, ty = 0): string {
  const n = (value: number) =>
    Math.abs(value) < 1e-12 ? "0" : String(Math.round(value * 1000) / 1000);
  return `matrix(${n(matrix.a)}, ${n(matrix.b)}, ${n(matrix.c)}, ${n(matrix.d)}, ${n(tx)}, ${n(ty)})`;
}

/** A short human label for the map. */
export function describe(matrix: Mat2): string {
  const det = determinant(matrix);
  if (Math.abs(det) < 1e-12) return "collapses the plane";
  if (det < 0) return "flips orientation";
  if (Math.abs(det - 1) < 1e-9) return "preserves area";
  return `area × ${formatNumber(det)}`;
}

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 10 ** digits) / 10 ** digits;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** Clamp a matrix's entries into a readable control range. */
export function clampMatrix(matrix: Mat2, limit = 2.5): Mat2 {
  const clamp = (value: number) =>
    Math.min(limit, Math.max(-limit, Number.isFinite(value) ? value : 0));
  return {
    a: clamp(matrix.a),
    b: clamp(matrix.b),
    c: clamp(matrix.c),
    d: clamp(matrix.d),
  };
}
