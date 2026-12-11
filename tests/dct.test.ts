import { describe, expect, it } from "vitest";
import {
  BLOCK,
  compressBlock,
  dct2,
  dequantize,
  idct2,
  mse,
  nonZeroCount,
  psnr,
  quantTable,
  quantize,
  sampleBlock,
} from "@/lib/math/dct";

const constant = (value: number) =>
  Array.from({ length: BLOCK }, () => new Array<number>(BLOCK).fill(value));

describe("the orthonormal DCT", () => {
  it("turns a constant block into a single DC coefficient", () => {
    const coefficients = dct2(constant(128));
    expect(coefficients[0]?.[0]).toBeCloseTo(1024, 8);
    for (let u = 0; u < BLOCK; u += 1) {
      for (let v = 0; v < BLOCK; v += 1) {
        if (u === 0 && v === 0) continue;
        expect(coefficients[u]?.[v] ?? 0).toBeCloseTo(0, 8);
      }
    }
  });

  it("round-trips any block", () => {
    const block = sampleBlock();
    const rebuilt = idct2(dct2(block));
    expect(mse(block, rebuilt)).toBeLessThan(1e-18);
  });
});

describe("quantization", () => {
  it("uses the standard table at quality 50", () => {
    expect(quantTable(50)[0]).toBe(16);
    expect(quantTable(50)[1]).toBe(11);
  });

  it("keeps everything at quality 100 and crushes at quality 10", () => {
    expect(new Set(quantTable(100))).toEqual(new Set([1]));
    expect(quantTable(10)[0]).toBe(80);
  });

  it("zeroes more coefficients as quality drops", () => {
    const coefficients = dct2(sampleBlock());
    const high = quantize(coefficients, 95);
    const low = quantize(coefficients, 10);
    expect(nonZeroCount(high)).toBeGreaterThan(nonZeroCount(low));
  });

  it("dequantizes back to the DCT domain", () => {
    const coefficients = dct2(sampleBlock());
    const quantized = quantize(coefficients, 50);
    const restored = dequantize(quantized, 50);
    expect(restored[0]?.[0]).toBeCloseTo(quantized[0]![0]! * 16, 8);
  });
});

describe("the lossy round trip", () => {
  it("is nearly perfect at quality 100 and visibly lossy at 10", () => {
    const block = sampleBlock();
    const high = compressBlock(block, 100);
    const low = compressBlock(block, 10);
    expect(psnr(block, high)).toBeGreaterThan(35);
    expect(psnr(block, low)).toBeLessThan(35);
    expect(psnr(block, high)).toBeGreaterThan(psnr(block, low));
  });

  it("returns infinity for identical blocks", () => {
    expect(psnr(sampleBlock(), sampleBlock())).toBe(
      Number.POSITIVE_INFINITY,
    );
  });
});
