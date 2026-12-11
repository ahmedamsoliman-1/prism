/**
 * UTF-8, written out by hand. Pure, no React, no TextEncoder.
 *
 * A code point is a number (U+1F600). UTF-8 is a variable-width encoding:
 * 1–4 bytes, where the first byte announces the length and every continuation
 * byte starts with 10. That prefix is the self-synchronising signal: drop into
 * a byte stream anywhere and skip to the next non-continuation byte.
 */

export const REPLACEMENT = "\uFFFD";

export interface ByteClass {
  kind: "ascii" | "lead" | "continuation" | "invalid";
  /** Total bytes in the sequence when this is a lead byte, else 0. */
  length: number;
}

export interface CodePointInfo {
  char: string;
  codePoint: number;
  bytes: number[];
  hex: string;
}

/** Classify one byte without looking at its neighbours. */
export function byteClass(byte: number): ByteClass {
  const b = byte & 0xff;
  if (b <= 0x7f) return { kind: "ascii", length: 1 };
  if (b >= 0xc2 && b <= 0xdf) return { kind: "lead", length: 2 };
  if (b >= 0xe0 && b <= 0xef) return { kind: "lead", length: 3 };
  if (b >= 0xf0 && b <= 0xf4) return { kind: "lead", length: 4 };
  if (b >= 0x80 && b <= 0xbf) return { kind: "continuation", length: 0 };
  return { kind: "invalid", length: 0 };
}

/** Encode one Unicode code point. Invalid points become U+FFFD. */
export function encodeCodePoint(codePoint: number): number[] {
  const cp =
    Number.isInteger(codePoint) &&
    codePoint >= 0 &&
    codePoint <= 0x10ffff &&
    !(codePoint >= 0xd800 && codePoint <= 0xdfff)
      ? codePoint
      : 0xfffd;

  if (cp < 0x80) return [cp];
  if (cp < 0x800) {
    return [0xc0 | (cp >> 6), 0x80 | (cp & 0x3f)];
  }
  if (cp < 0x10000) {
    return [
      0xe0 | (cp >> 12),
      0x80 | ((cp >> 6) & 0x3f),
      0x80 | (cp & 0x3f),
    ];
  }
  return [
    0xf0 | (cp >> 18),
    0x80 | ((cp >> 12) & 0x3f),
    0x80 | ((cp >> 6) & 0x3f),
    0x80 | (cp & 0x3f),
  ];
}

/** Encode a string into bytes. */
export function encodeUtf8(text: string): number[] {
  const bytes: number[] = [];
  for (const character of text) {
    const codePoint = character.codePointAt(0) ?? 0xfffd;
    bytes.push(...encodeCodePoint(codePoint));
  }
  return bytes;
}

function decodeOne(
  bytes: readonly number[],
  start: number,
): { codePoint: number; length: number } {
  const first = bytes[start] ?? 0;
  const info = byteClass(first);
  if (info.kind === "ascii") return { codePoint: first, length: 1 };
  if (info.kind !== "lead") return { codePoint: 0xfffd, length: 1 };

  const need = info.length - 1;
  if (start + need >= bytes.length) return { codePoint: 0xfffd, length: 1 };

  let codePoint = first & (0x7f >> info.length);
  for (let i = 1; i <= need; i += 1) {
    const next = bytes[start + i] ?? 0;
    if (byteClass(next).kind !== "continuation") {
      return { codePoint: 0xfffd, length: 1 };
    }
    codePoint = (codePoint << 6) | (next & 0x3f);
  }

  // Reject overlong forms and out-of-range points.
  const minimum = [0, 0, 0x80, 0x800, 0x10000][info.length] ?? 0;
  if (codePoint < minimum || codePoint > 0x10ffff) {
    return { codePoint: 0xfffd, length: 1 };
  }
  if (codePoint >= 0xd800 && codePoint <= 0xdfff) {
    return { codePoint: 0xfffd, length: 1 };
  }

  return { codePoint, length: info.length };
}

/** Decode bytes to text, replacing malformed sequences one byte at a time. */
export function decodeUtf8(bytes: readonly number[]): string {
  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const { codePoint, length } = decodeOne(bytes, i);
    out += String.fromCodePoint(codePoint);
    i += length;
  }
  return out;
}

/** "F0 9F 98 80" — uppercase, space separated. */
export function formatBytes(bytes: readonly number[]): string {
  return bytes
    .map((byte) => (byte & 0xff).toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

/** Index of every byte that starts a character. */
export function boundaries(bytes: readonly number[]): number[] {
  const starts: number[] = [];
  bytes.forEach((byte, index) => {
    if (byteClass(byte).kind !== "continuation") starts.push(index);
  });
  return starts;
}

/**
 * Cut a byte array to at most `maxBytes`, without splitting a character.
 * A truncated multi-byte sequence at the end is dropped whole.
 */
export function truncateToBoundary(
  bytes: readonly number[],
  maxBytes: number,
): number[] {
  const limit = Math.max(0, Math.floor(maxBytes));
  if (limit >= bytes.length) return [...bytes];

  let end = limit;
  while (end > 0 && byteClass(bytes[end] ?? 0).kind === "continuation") {
    end -= 1;
  }
  return bytes.slice(0, end);
}

/** How many bytes the string occupies in UTF-8. */
export function utf8Length(text: string): number {
  return encodeUtf8(text).length;
}

/** Per-character details for the byte-stream UI. */
export function inspect(text: string): CodePointInfo[] {
  return Array.from(text).map((char) => {
    const codePoint = char.codePointAt(0) ?? 0xfffd;
    const bytes = encodeCodePoint(codePoint);
    return { char, codePoint, bytes, hex: formatBytes(bytes) };
  });
}

/** "U+1F600" */
export function codePointLabel(codePoint: number): string {
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;
}

/**
 * Where the decoder would resume if it landed on `start`. Any continuation
 * byte is skipped; a lead byte is a safe place to start a character.
 */
export function resyncFrom(bytes: readonly number[], start: number): number {
  let i = Math.max(0, Math.min(bytes.length, Math.floor(start)));
  while (i < bytes.length && byteClass(bytes[i] ?? 0).kind === "continuation") {
    i += 1;
  }
  return i;
}
