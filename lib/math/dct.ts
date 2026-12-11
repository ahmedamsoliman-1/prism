/**
 * JPEG's 8×8 DCT and quantization. Pure, no React.
 *
 * JPEG does not store pixels; it stores frequencies for each 8×8 block. The
 * DCT is orthonormal, so a block and its coefficients carry the same energy.
 * Quantization is where information is lost: divide by a table and round.
 */

export const BLOCK = 8;

/** The standard JPEG luma quantization table at quality 50. */
const LUMA_TABLE = [
  16, 11, 10, 16, 24, 40, 51, 61,
  12, 12, 14, 19, 26, 58, 60, 55,
  14, 13, 16, 24, 40, 57, 69, 56,
  14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77,
  24, 35, 55, 64, 81, 104, 113, 92,
  49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
] as const;

function c(u: number): number {
  return u === 0 ? 1 / Math.sqrt(2) : 1;
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

/** Orthonormal 8×8 DCT-II. A constant block of 128 has DC 1024. */
export function dct2(block: readonly number[][]): number[][] {
  const out: number[][] = Array.from({ length: BLOCK }, () =>
    new Array<number>(BLOCK).fill(0),
  );

  for (let u = 0; u < BLOCK; u += 1) {
    for (let v = 0; v < BLOCK; v += 1) {
      let sum = 0;
      for (let x = 0; x < BLOCK; x += 1) {
        for (let y = 0; y < BLOCK; y += 1) {
          sum +=
            (block[x]?.[y] ?? 0) *
            Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      const value = 0.25 * c(u) * c(v) * sum;
      const row = out[u];
      if (row) row[v] = value;
    }
  }

  return out;
}

/** Orthonormal inverse DCT. */
export function idct2(coefficients: readonly number[][]): number[][] {
  const out: number[][] = Array.from({ length: BLOCK }, () =>
    new Array<number>(BLOCK).fill(0),
  );

  for (let x = 0; x < BLOCK; x += 1) {
    for (let y = 0; y < BLOCK; y += 1) {
      let sum = 0;
      for (let u = 0; u < BLOCK; u += 1) {
        for (let v = 0; v < BLOCK; v += 1) {
          sum +=
            c(u) *
            c(v) *
            (coefficients[u]?.[v] ?? 0) *
            Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      const row = out[x];
      if (row) row[y] = 0.25 * sum;
    }
  }

  return out;
}

/** Flat 64-entry quantization table for a JPEG quality 1..100. */
export function quantTable(quality: number): number[] {
  const q = Math.min(100, Math.max(1, Math.round(quality)));
  const scale = q < 50 ? 5000 / q : 200 - 2 * q;
  return Array.from({ length: 64 }, (_, i) => {
    const base = LUMA_TABLE[i] ?? 1;
    return Math.min(255, Math.max(1, Math.floor((base * scale + 50) / 100)));
  });
}

function tableAt(table: readonly number[], u: number, v: number): number {
  return table[u * BLOCK + v] ?? 1;
}

/** Divide coefficients by the table and round. This is the lossy step. */
export function quantize(
  coefficients: readonly number[][],
  quality: number,
): number[][] {
  const table = quantTable(quality);
  return coefficients.map((row, u) =>
    row.map((value, v) => Math.round(value / tableAt(table, u, v))),
  );
}

/** Multiply quantized coefficients back into the DCT domain. */
export function dequantize(
  quantized: readonly number[][],
  quality: number,
): number[][] {
  const table = quantTable(quality);
  return quantized.map((row, u) =>
    row.map((value, v) => value * tableAt(table, u, v)),
  );
}

/** The full lossy round trip for one block, clipped to bytes. */
export function compressBlock(
  block: readonly number[][],
  quality: number,
): number[][] {
  const quantized = quantize(dct2(block), quality);
  return idct2(dequantize(quantized, quality)).map((row) =>
    row.map(clampByte),
  );
}

/** Mean squared error between two blocks. */
export function mse(
  a: readonly number[][],
  b: readonly number[][],
): number {
  let total = 0;
  let count = 0;
  for (let x = 0; x < BLOCK; x += 1) {
    for (let y = 0; y < BLOCK; y += 1) {
      const difference = (a[x]?.[y] ?? 0) - (b[x]?.[y] ?? 0);
      total += difference * difference;
      count += 1;
    }
  }
  return count === 0 ? 0 : total / count;
}

/** Peak signal-to-noise ratio in dB; infinity for identical blocks. */
export function psnr(
  original: readonly number[][],
  reconstructed: readonly number[][],
): number {
  const error = mse(original, reconstructed);
  if (error === 0) return Number.POSITIVE_INFINITY;
  return 10 * Math.log10((255 * 255) / error);
}

/** How many coefficients survive quantization (are non-zero). */
export function nonZeroCount(quantized: readonly number[][]): number {
  return quantized.reduce(
    (total, row) => total + row.filter((value) => value !== 0).length,
    0,
  );
}

/** A deterministic 8×8 test block: a diagonal ramp with a soft edge. */
export function sampleBlock(): number[][] {
  return Array.from({ length: BLOCK }, (_, x) =>
    Array.from({ length: BLOCK }, (_, y) =>
      Math.round(
        128 +
          64 * Math.sin(((x + 1) * (y + 2) * Math.PI) / 20) +
          24 * Math.cos((x - y) / 2),
      ),
    ),
  );
}
