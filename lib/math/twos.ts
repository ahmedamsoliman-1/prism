/**
 * Fixed-width integer arithmetic, two's complement. Pure, no React.
 *
 * Bits are MSB-first, matching the BitGrid. Values are stored as unsigned
 * integers 0..2^width−1; the signed reading is the same bits interpreted with
 * the top bit as −2^(width−1).
 */

export function maskFor(width: number): number {
  const w = Math.max(1, Math.min(32, Math.trunc(width)));
  return 2 ** w - 1;
}

/** Wrap any integer into [0, 2^width). */
export function toUnsigned(value: number, width = 8): number {
  const w = Math.max(1, Math.min(32, Math.trunc(width)));
  const modulus = 2 ** w;
  return ((Math.trunc(value) % modulus) + modulus) % modulus;
}

/** Interpret raw bits as a signed integer. */
export function toSigned(raw: number, width = 8): number {
  const w = Math.max(1, Math.min(32, Math.trunc(width)));
  const unsigned = toUnsigned(raw, w);
  const signBit = 2 ** (w - 1);
  return unsigned >= signBit ? unsigned - 2 ** w : unsigned;
}

/** MSB-first bit string: bitString(-1, 8) === "11111111". */
export function bitString(value: number, width = 8): string {
  return toUnsigned(value, width)
    .toString(2)
    .padStart(Math.max(1, Math.min(32, Math.trunc(width))), "0");
}

/** Parse a bit string back to a raw unsigned value. */
export function fromBitString(bits: string): number {
  const cleaned = bits.replace(/[^01]/g, "");
  if (!cleaned) return 0;
  return Number.parseInt(cleaned, 2);
}

/** Flip every bit in the width. */
export function invert(raw: number, width = 8): number {
  return toUnsigned(~toUnsigned(raw, width), width);
}

/** Two's-complement negation: invert and add one. */
export function negate(raw: number, width = 8): number {
  return toUnsigned(invert(raw, width) + 1, width);
}

export interface AddResult {
  /** Raw wrapped bits, 0..2^width−1. */
  raw: number;
  /** Unsigned interpretation. */
  unsigned: number;
  /** Signed interpretation. */
  signed: number;
  /** True when the addition produced a bit beyond the width. */
  carryOut: boolean;
  /** True when signed overflow occurred (same-sign inputs, different result). */
  overflow: boolean;
}

/** Add two fixed-width integers, wrapping at the width. */
export function add(a: number, b: number, width = 8): AddResult {
  const w = Math.max(1, Math.min(32, Math.trunc(width)));
  const left = toUnsigned(a, w);
  const right = toUnsigned(b, w);
  const sum = left + right;
  const raw = toUnsigned(sum, w);
  const signedLeft = toSigned(left, w);
  const signedRight = toSigned(right, w);
  const signed = toSigned(raw, w);

  return {
    raw,
    unsigned: raw,
    signed,
    carryOut: sum > maskFor(w),
    overflow: signedLeft >= 0 && signedRight >= 0
      ? signed < 0
      : signedLeft < 0 && signedRight < 0
        ? signed >= 0
        : false,
  };
}

/** a − b as a + (−b), all in the same width. */
export function subtract(a: number, b: number, width = 8): AddResult {
  return add(a, negate(b, width), width);
}

export interface Range {
  min: number;
  max: number;
}

export function unsignedRange(width = 8): Range {
  return { min: 0, max: maskFor(width) };
}

export function signedRange(width = 8): Range {
  const w = Math.max(1, Math.min(32, Math.trunc(width)));
  return { min: -(2 ** (w - 1)), max: 2 ** (w - 1) - 1 };
}

/** How many values the width can hold. */
export function valueCount(width = 8): number {
  return 2 ** Math.max(1, Math.min(32, Math.trunc(width)));
}
