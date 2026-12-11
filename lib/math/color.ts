/**
 * Pure colour maths for the RGB exhibit. Knows nothing about React.
 *
 * Every number the /rgb page displays is derived from this module, and every
 * function here has a test in tests/color.test.ts.
 *
 * Two spaces appear throughout:
 *  - sRGB: the 0–255 byte values in a hex code (what you type in CSS).
 *  - Linear light: the physical amount of light, after undoing the sRGB
 *    transfer curve. Adding and averaging light happens here.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const BYTE_MAX = 255;

/** Clamp to [min, max]; used before every byte conversion. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Clamp and round to an integer byte in [0, 255]. */
export function clampByte(value: number): number {
  return Math.round(clamp(Number.isFinite(value) ? value : 0, 0, BYTE_MAX));
}

/* -------------------------------------------------------------------------- */
/* Hex ↔ RGB ↔ binary                                                          */
/* -------------------------------------------------------------------------- */

/** Two lowercase hex digits for a byte: 119 -> "77". */
export function byteToHex(value: number): string {
  return clampByte(value).toString(16).padStart(2, "0");
}

/** Eight binary digits for a byte: 119 -> "01110111". */
export function byteToBinary(value: number): string {
  return clampByte(value).toString(2).padStart(8, "0");
}

/** Parse "01110111" -> 119. Invalid input becomes 0. */
export function binaryToByte(binary: string): number {
  const parsed = Number.parseInt(binary, 2);
  return clampByte(Number.isNaN(parsed) ? 0 : parsed);
}

/**
 * Parse "#FF7700", "ff7700" or shorthand "#f70".
 * Returns null for anything that is not a 3- or 6-digit hex colour.
 */
export function hexToRgb(hex: string): Rgb | null {
  const raw = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(raw)) return null;

  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((digit) => digit + digit)
          .join("")
      : raw;

  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

/** "#ff7700" (lowercase, always six digits). */
export function rgbToHex(rgb: Rgb): string {
  return `#${byteToHex(rgb.r)}${byteToHex(rgb.g)}${byteToHex(rgb.b)}`;
}

/** "11111111 01110111 00000000" — bytes separated for readability. */
export function rgbToBinary(rgb: Rgb): string {
  return [rgb.r, rgb.g, rgb.b].map(byteToBinary).join(" ");
}

/** The packed 24-bit integer: r·2¹⁶ + g·2⁸ + b. */
export function rgbToInt(rgb: Rgb): number {
  const { r, g, b } = { r: clampByte(rgb.r), g: clampByte(rgb.g), b: clampByte(rgb.b) };
  return (r << 16) | (g << 8) | b;
}

/** Unpack a 24-bit integer back into bytes. */
export function intToRgb(value: number): Rgb {
  const n = Math.trunc(clamp(value, 0, 0xffffff));
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

/* -------------------------------------------------------------------------- */
/* The sRGB transfer curve                                                     */
/* -------------------------------------------------------------------------- */

/** sRGB channel (0–1) → linear light (0–1). */
export function srgbToLinear(channel: number): number {
  const c = clamp(channel, 0, 1);
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Linear light (0–1) → sRGB channel (0–1). */
export function linearToSrgb(channel: number): number {
  const c = clamp(channel, 0, 1);
  const encoded = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return clamp(encoded, 0, 1);
}

/** 0–255 byte → linear light 0–1. */
export function byteToLinear(value: number): number {
  return srgbToLinear(clampByte(value) / BYTE_MAX);
}

/** Linear light 0–1 → 0–255 byte. */
export function linearToByte(value: number): number {
  return clampByte(linearToSrgb(value) * BYTE_MAX);
}

/* -------------------------------------------------------------------------- */
/* Luminance and contrast (WCAG 2.x)                                           */
/* -------------------------------------------------------------------------- */

/** WCAG relative luminance, 0 (black) – 1 (white). */
export function relativeLuminance(rgb: Rgb): number {
  const r = srgbToLinear(clampByte(rgb.r) / BYTE_MAX);
  const g = srgbToLinear(clampByte(rgb.g) / BYTE_MAX);
  const b = srgbToLinear(clampByte(rgb.b) / BYTE_MAX);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two relative luminances: (L1 + 0.05) / (L2 + 0.05). */
export function contrastRatio(luminanceA: number, luminanceB: number): number {
  const a = clamp(luminanceA, 0, 1);
  const b = clamp(luminanceB, 0, 1);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Contrast ratio between two colours, order-independent. */
export function contrastRatioRgb(a: Rgb, b: Rgb): number {
  return contrastRatio(relativeLuminance(a), relativeLuminance(b));
}

export type ContrastGrade = "AAA" | "AA" | "AA Large" | "Fail";

/**
 * The best WCAG level a ratio earns for normal text.
 * Large text (≥ 18.66px bold / 24px) may use the lower thresholds.
 */
export function contrastGrade(ratio: number): ContrastGrade {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

/* -------------------------------------------------------------------------- */
/* Blending: sRGB vs linear light                                              */
/* -------------------------------------------------------------------------- */

/** Naive blend in sRGB space — what a legacy CSS gradient does. */
export function interpolateSrgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t, 0, 1);
  const lerp = (x: number, y: number) => x + (y - x) * k;
  return {
    r: clampByte(lerp(a.r, b.r)),
    g: clampByte(lerp(a.g, b.g)),
    b: clampByte(lerp(a.b, b.b)),
  };
}

/** Blend in linear light — the physically even ramp. */
export function interpolateLinear(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t, 0, 1);
  const lerp = (x: number, y: number) => x + (y - x) * k;
  return {
    r: linearToByte(lerp(byteToLinear(a.r), byteToLinear(b.r))),
    g: linearToByte(lerp(byteToLinear(a.g), byteToLinear(b.g))),
    b: linearToByte(lerp(byteToLinear(a.b), byteToLinear(b.b))),
  };
}

/** A ramp of `steps` swatches from a to b, inclusive, in the chosen space. */
export function ramp(
  a: Rgb,
  b: Rgb,
  steps: number,
  space: "srgb" | "linear",
): Rgb[] {
  const count = Math.max(2, Math.trunc(steps));
  const blend = space === "srgb" ? interpolateSrgb : interpolateLinear;
  return Array.from({ length: count }, (_, i) =>
    blend(a, b, i / (count - 1)),
  );
}

/* -------------------------------------------------------------------------- */
/* Additive and subtractive light                                              */
/* -------------------------------------------------------------------------- */

/** Two light sources added (clamped) — the additive result of an overlap. */
export function addChannels(a: Rgb, b: Rgb): Rgb {
  return {
    r: clampByte(a.r + b.r),
    g: clampByte(a.g + b.g),
    b: clampByte(a.b + b.b),
  };
}

/** Two filters multiplied — the subtractive result of an overlap. */
export function multiplyChannels(a: Rgb, b: Rgb): Rgb {
  return {
    r: clampByte((a.r * b.r) / BYTE_MAX),
    g: clampByte((a.g * b.g) / BYTE_MAX),
    b: clampByte((a.b * b.b) / BYTE_MAX),
  };
}

/* -------------------------------------------------------------------------- */
/* HSL (for copy-ready CSS)                                                    */
/* -------------------------------------------------------------------------- */

export interface Hsl {
  /** Hue in degrees, 0–360. */
  h: number;
  /** Saturation in percent, 0–100. */
  s: number;
  /** Lightness in percent, 0–100. */
  l: number;
}

/** RGB → HSL, the numbers CSS `hsl()` expects. */
export function rgbToHsl(rgb: Rgb): Hsl {
  const r = clampByte(rgb.r) / BYTE_MAX;
  const g = clampByte(rgb.g) / BYTE_MAX;
  const b = clampByte(rgb.b) / BYTE_MAX;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) return { h: 0, s: 0, l: l * 100 };

  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;

  h *= 60;
  if (h < 0) h += 360;

  return { h, s: s * 100, l: l * 100 };
}

/* -------------------------------------------------------------------------- */
/* Perceived brightness ordering                                               */
/* -------------------------------------------------------------------------- */

/** A new array, brightest (highest relative luminance) first. */
export function sortByLuminance<T extends Rgb>(colors: readonly T[]): T[] {
  return [...colors].sort(
    (a, b) => relativeLuminance(b) - relativeLuminance(a),
  );
}
