import { describe, expect, it } from "vitest";
import {
  binomial,
  convolve,
  diceSum,
  histogram,
  meanOf,
  normalCdf,
  normalPdf,
  normalize,
  stdDevOf,
  varianceOf,
} from "@/lib/math/bell";

describe("dice sums", () => {
  it("is uniform for one die", () => {
    const one = diceSum(6, 1);
    expect(one.sums).toEqual([1, 2, 3, 4, 5, 6]);
    for (const probability of one.probabilities) {
      expect(probability).toBeCloseTo(1 / 6, 12);
    }
  });

  it("is triangular for two dice", () => {
    const two = diceSum(6, 2);
    const expected = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((n) => n / 36);
    expect(two.probabilities).toHaveLength(11);
    two.probabilities.forEach((value, index) => {
      expect(value).toBeCloseTo(expected[index] ?? 0, 12);
    });
  });

  it("has the right mean and variance", () => {
    const two = diceSum(6, 2);
    expect(meanOf(two.probabilities, 2)).toBeCloseTo(7, 12);
    expect(varianceOf(two.probabilities, 2)).toBeCloseTo(35 / 6, 12);
    expect(stdDevOf(two.probabilities, 2)).toBeCloseTo(Math.sqrt(35 / 6), 12);
  });

  it("grows the mean linearly and the spread by sqrt(n)", () => {
    const ten = diceSum(6, 10);
    expect(meanOf(ten.probabilities, 10)).toBeCloseTo(35, 12);
    expect(stdDevOf(ten.probabilities, 10)).toBeCloseTo(
      Math.sqrt((10 * 35) / 12),
      12,
    );
  });
});

describe("convolution", () => {
  it("convolves two coins", () => {
    expect(convolve([0.5, 0.5], [0.5, 0.5])).toEqual([0.25, 0.5, 0.25]);
  });

  it("normalises weights", () => {
    expect(normalize([1, 1, 2])).toEqual([0.25, 0.25, 0.5]);
    expect(normalize([0, 0])).toEqual([0, 0]);
  });
});

describe("the normal", () => {
  it("has its familiar peak", () => {
    expect(normalPdf(0, 0, 1)).toBeCloseTo(0.3989422804, 9);
  });

  it("has a CDF of one half at the mean", () => {
    expect(normalCdf(0, 0, 1)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.96, 0, 1)).toBeCloseTo(0.975, 3);
  });

  it("builds binomial probabilities", () => {
    const p = binomial(4, 0.5);
    expect(p).toHaveLength(5);
    expect(p[2]).toBeCloseTo(6 / 16, 12);
    expect(p.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
  });
});

describe("histograms", () => {
  it("buckets samples", () => {
    const result = histogram([0, 0.25, 0.5, 0.75, 1], 4);
    expect(result.counts.reduce((a, b) => a + b, 0)).toBe(5);
    expect(result.counts).toHaveLength(4);
  });

  it("handles an empty sample", () => {
    expect(histogram([], 8)).toEqual({ min: 0, max: 0, counts: [] });
  });
});
