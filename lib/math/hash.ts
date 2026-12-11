/**
 * SHA-256, written out. Pure, no React.
 *
 * A digest is a fixed 256-bit fingerprint. Flip one input bit and roughly
 * half the output bits change — that is avalanche, and it is why a hash is
 * useful for integrity but is not encryption.
 */

import { encodeUtf8 } from "./utf8";

const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
] as const;

function rotr(value: number, bits: number): number {
  return ((value >>> bits) | (value << (32 - bits))) >>> 0;
}

function add32(...values: number[]): number {
  let sum = 0;
  for (const value of values) sum = (sum + (value >>> 0)) >>> 0;
  return sum;
}

/** The 32-byte SHA-256 digest of a byte array. */
export function sha256Bytes(input: readonly number[]): number[] {
  const bytes: number[] = input.map((byte) => byte & 0xff);
  const bitLength = bytes.length * 8;

  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);

  const high = Math.floor(bitLength / 2 ** 32);
  const low = bitLength >>> 0;
  bytes.push(
    (high >>> 24) & 0xff,
    (high >>> 16) & 0xff,
    (high >>> 8) & 0xff,
    high & 0xff,
    (low >>> 24) & 0xff,
    (low >>> 16) & 0xff,
    (low >>> 8) & 0xff,
    low & 0xff,
  );

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Array<number>(64);

  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      const j = offset + i * 4;
      w[i] =
        (((bytes[j] ?? 0) << 24) |
          ((bytes[j + 1] ?? 0) << 16) |
          ((bytes[j + 2] ?? 0) << 8) |
          (bytes[j + 3] ?? 0)) >>>
        0;
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 =
        rotr(w[i - 15] ?? 0, 7) ^
        rotr(w[i - 15] ?? 0, 18) ^
        ((w[i - 15] ?? 0) >>> 3);
      const s1 =
        rotr(w[i - 2] ?? 0, 17) ^
        rotr(w[i - 2] ?? 0, 19) ^
        ((w[i - 2] ?? 0) >>> 10);
      w[i] = add32(w[i - 16] ?? 0, s0, w[i - 7] ?? 0, s1);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = add32(h, S1, ch, K[i] ?? 0, w[i] ?? 0);
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = add32(S0, maj);

      h = g;
      g = f;
      f = e;
      e = add32(d, temp1);
      d = c;
      c = b;
      b = a;
      a = add32(temp1, temp2);
    }

    h0 = add32(h0, a);
    h1 = add32(h1, b);
    h2 = add32(h2, c);
    h3 = add32(h3, d);
    h4 = add32(h4, e);
    h5 = add32(h5, f);
    h6 = add32(h6, g);
    h7 = add32(h7, h);
  }

  const words = [h0, h1, h2, h3, h4, h5, h6, h7];
  const digest: number[] = [];
  for (const word of words) {
    digest.push(
      (word >>> 24) & 0xff,
      (word >>> 16) & 0xff,
      (word >>> 8) & 0xff,
      word & 0xff,
    );
  }
  return digest;
}

/** Hex bytes, lowercase. */
export function bytesToHex(bytes: readonly number[]): string {
  return bytes
    .map((byte) => (byte & 0xff).toString(16).padStart(2, "0"))
    .join("");
}

/** Parse lowercase or uppercase hex. Invalid pairs become 0. */
export function hexToBytes(hex: string): number[] {
  const cleaned = hex.replace(/^0x/i, "").replace(/[^0-9a-f]/gi, "");
  const padded = cleaned.length % 2 === 0 ? cleaned : `${cleaned}0`;
  const bytes: number[] = [];
  for (let i = 0; i < padded.length; i += 2) {
    bytes.push(Number.parseInt(padded.slice(i, i + 2), 16) || 0);
  }
  return bytes;
}

/** Digest of a string (UTF-8) or bytes. */
export function sha256(input: string | readonly number[]): number[] {
  return sha256Bytes(typeof input === "string" ? encodeUtf8(input) : input);
}

export function sha256Hex(input: string | readonly number[]): string {
  return bytesToHex(sha256(input));
}

/** Encode a string as UTF-8 bytes. */
export function encodeUtf8Safe(text: string): number[] {
  return encodeUtf8(text);
}

/** Clone with one bit flipped. Bit 0 is the most significant bit of byte 0. */
export function flipBit(bytes: readonly number[], bitIndex: number): number[] {
  const copy = bytes.map((byte) => byte & 0xff);
  if (copy.length === 0) return copy;
  const index = ((Math.trunc(bitIndex) % (copy.length * 8)) + copy.length * 8) %
    (copy.length * 8);
  const byteIndex = Math.floor(index / 8);
  const bitInByte = 7 - (index % 8);
  copy[byteIndex] = (copy[byteIndex] ?? 0) ^ (1 << bitInByte);
  return copy;
}

/** Number of differing bits between two byte arrays. */
export function hammingDistance(
  a: readonly number[],
  b: readonly number[],
): number {
  const length = Math.max(a.length, b.length);
  let distance = 0;
  for (let i = 0; i < length; i += 1) {
    let diff = (a[i] ?? 0) ^ (b[i] ?? 0);
    while (diff !== 0) {
      distance += diff & 1;
      diff >>>= 1;
    }
  }
  return distance;
}

export interface Avalanche {
  original: number[];
  changed: number[];
  /** Bits that differ between the two digests, 0–256. */
  distance: number;
  /** The share of digest bits that changed, 0–1. */
  fraction: number;
}

/** Flip one input bit and compare the two digests. */
export function avalanche(
  input: readonly number[],
  bitIndex: number,
): Avalanche {
  const original = sha256Bytes(input);
  const changed = sha256Bytes(flipBit(input, bitIndex));
  const distance = hammingDistance(original, changed);
  return {
    original,
    changed,
    distance,
    fraction: distance / 256,
  };
}

/** The first `count` bytes, for a short readout. */
export function digestPreview(bytes: readonly number[], count = 8): string {
  return bytesToHex(bytes.slice(0, count));
}
