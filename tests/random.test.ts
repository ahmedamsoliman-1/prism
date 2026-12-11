import { describe, expect, it } from "vitest";
import {
  chiSquareUniform,
  histogram,
  lattice,
  lcg,
  mulberry32,
  periodOfLcg,
  seedFromString,
  take,
  xorshift32,
} from "@/lib/math/random";

describe("determinism", () => {
  it("repeats for the same seed", () => {
    expect(take(mulberry32(42), 5)).toEqual(take(mulberry32(42), 5));
  });

  it("differs for a different seed", () => {
    expect(take(mulberry32(42), 5)).not.toEqual(take(mulberry32(43), 5));
  });

  it("stays in [0, 1)", () => {
    for (const rng of [mulberry32(1), xorshift32(1), lcg(1)]) {
      for (const value of take(rng, 1000)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(1);
      }
    }
  });
});

describe("generators", () => {
  it("xorshift is deterministic", () => {
    expect(take(xorshift32(7), 4)).toEqual(take(xorshift32(7), 4));
  });

  it("LCG has a detectable period", () => {
    expect(periodOfLcg(0, 5, 1, 16)).toBe(16);
  });

  it("turns strings into stable seeds", () => {
    expect(seedFromString("prism")).toBe(seedFromString("prism"));
    expect(seedFromString("prism")).not.toBe(seedFromString("prism "));
    expect(seedFromString("prism")).toBeGreaterThanOrEqual(0);
  });
});

describe("statistics", () => {
  it("fills a lattice with pairs", () => {
    const points = lattice(1234, 50);
    expect(points).toHaveLength(50);
    expect(points[0]?.x).toBeGreaterThanOrEqual(0);
    expect(points[0]?.y).toBeLessThan(1);
  });

  it("counts a histogram back to the sample size", () => {
    const values = take(mulberry32(9), 500);
    const counts = histogram(values, 10);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(500);
  });

  it("passes a loose chi-square check", () => {
    const values = take(mulberry32(2026), 10_000);
    expect(chiSquareUniform(values, 10)).toBeLessThan(50);
  });
});
