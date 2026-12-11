/**
 * IEEE-754 double precision, made visible. Pure, no React.
 *
 * A double is sign · significand · 2^exponent, with 53 significant binary
 * digits. Decimals like 0.1 have no finite binary form, so the nearest double
 * is stored instead. The gap to the next double is the ULP, and it grows with
 * the exponent — that is the whole chapter.
 */

const BUFFER = new ArrayBuffer(8);
const VIEW = new DataView(BUFFER);

const SIGN_MASK = 1n << 63n;
const EXPONENT_MASK = 0x7ffn;
const FRACTION_MASK = (1n << 52n) - 1n;

export const FLOAT_DEFAULTS = { a: 0.1, b: 0.2 } as const;

/** The raw 64 bits of a double, big-endian order. */
export function floatBits(value: number): bigint {
  VIEW.setFloat64(0, value, false);
  return VIEW.getBigUint64(0, false);
}

/** Rebuild a double from its 64 bits. */
export function bitsToFloat(bits: bigint): number {
  VIEW.setBigUint64(0, bits & ((1n << 64n) - 1n), false);
  return VIEW.getFloat64(0, false);
}

export interface FloatParts {
  sign: 1 | -1;
  /** Unbiased binary exponent of the binade. */
  exponent: number;
  /** The stored biased exponent, 0–2047. */
  biasedExponent: number;
  /** The 52 stored fraction bits. */
  fraction: bigint;
  /** Significand: 1.fraction for normals, 0.fraction for subnormals. */
  significand: number;
  /** True for subnormal values (and zero). */
  subnormal: boolean;
}

/** Split a finite double into its fields. Infinity/NaN report exponent 1024. */
export function floatParts(value: number): FloatParts {
  const bits = floatBits(value);
  const sign = (bits & SIGN_MASK) === 0n ? 1 : -1;
  const biasedExponent = Number((bits >> 52n) & EXPONENT_MASK);
  const fraction = bits & FRACTION_MASK;
  const subnormal = biasedExponent === 0;
  const significand = subnormal
    ? Number(fraction) / 2 ** 52
    : 1 + Number(fraction) / 2 ** 52;

  return {
    sign,
    exponent: biasedExponent === 0 ? -1022 : biasedExponent - 1023,
    biasedExponent,
    fraction,
    significand,
    subnormal,
  };
}

/**
 * Distance to the next representable double at this magnitude.
 * ulp(1) = 2^-52; ulp(2) = 2^-51; ulp(0) = 2^-1074.
 */
export function ulp(value: number): number {
  const magnitude = Math.abs(value);
  if (!Number.isFinite(magnitude)) return Number.NaN;
  if (magnitude === 0) return 2 ** -1074;

  const { biasedExponent } = floatParts(magnitude);
  if (biasedExponent === 0) return 2 ** -1074;
  return 2 ** (biasedExponent - 1023 - 52);
}

/** The next double toward +Infinity. */
export function nextUp(value: number): number {
  if (Number.isNaN(value) || value === Number.POSITIVE_INFINITY) return value;
  if (value === 0) return Number.MIN_VALUE;

  const bits = floatBits(value);
  return bitsToFloat(value > 0 ? bits + 1n : bits - 1n);
}

/** The next double toward -Infinity. */
export function nextDown(value: number): number {
  if (Number.isNaN(value) || value === Number.NEGATIVE_INFINITY) return value;
  if (value === 0) return -Number.MIN_VALUE;

  const bits = floatBits(value);
  return bitsToFloat(value > 0 ? bits - 1n : bits + 1n);
}

/** How many doubles sit strictly between two positive finite values. */
export function floatsBetween(a: number, b: number): bigint {
  const low = Math.min(Math.abs(a), Math.abs(b));
  const high = Math.max(Math.abs(a), Math.abs(b));
  if (!Number.isFinite(low) || !Number.isFinite(high)) return 0n;
  if (low === high) return 0n;

  const lowBits = floatBits(low);
  const highBits = floatBits(high);
  return highBits > lowBits ? highBits - lowBits - 1n : 0n;
}

/**
 * The first `digits` binary digits after the point. 0.1 starts
 * 0.0001100110011… — the pattern never terminates.
 */
export function binaryFraction(value: number, digits = 24): string {
  const sign = value < 0 ? "-" : "";
  const magnitude = Math.abs(value);
  const whole = Math.floor(magnitude);
  let fraction = magnitude - whole;
  let out = "";

  for (let i = 0; i < digits; i += 1) {
    fraction *= 2;
    if (fraction >= 1) {
      out += "1";
      fraction -= 1;
    } else {
      out += "0";
    }
  }

  return `${sign}${whole.toString(2)}.${out}`;
}

/** Shortest round-tripping decimal form: String(0.1 + 0.2). */
export function formatFloat(value: number): string {
  return String(value);
}

/** Relative error |approx − exact| / |exact|, with a zero-safe branch. */
export function relativeError(approx: number, exact: number): number {
  if (exact === 0) return approx === 0 ? 0 : Number.POSITIVE_INFINITY;
  return Math.abs(approx - exact) / Math.abs(exact);
}

/** Scientific notation with a fixed mantissa width, for gap readouts. */
export function formatGap(value: number): string {
  if (value === 0) return "0";
  return value.toExponential(2).replace("e", " × 10^");
}

/** Distance from `value` to the nearest representable double. */
export function roundingError(value: number): number {
  return value - bitsToFloat(floatBits(value));
}
