import { describe, expect, it } from "vitest";
import {
  binaryFraction,
  bitsToFloat,
  floatBits,
  floatParts,
  floatsBetween,
  formatGap,
  nextDown,
  nextUp,
  relativeError,
  ulp,
} from "@/lib/math/float";

describe("IEEE-754 bits", () => {
  it("round-trips raw bits", () => {
    for (const value of [0, -0, 1, -1, 0.1, 0.2, 1234.5]) {
      expect(bitsToFloat(floatBits(value))).toBe(value);
    }
  });

  it("knows the famous 0.1 bit pattern", () => {
    expect(floatBits(0.1)).toBe(0x3fb999999999999an);
  });

  it("splits one into sign, exponent and significand", () => {
    const parts = floatParts(1);
    expect(parts.sign).toBe(1);
    expect(parts.exponent).toBe(0);
    expect(parts.significand).toBe(1);
    expect(parts.subnormal).toBe(false);
  });

  it("reads negative values", () => {
    expect(floatParts(-2).sign).toBe(-1);
    expect(floatParts(-2).exponent).toBe(1);
  });
});

describe("the gap (ULP)", () => {
  it("is 2^-52 at 1 and doubles at 2", () => {
    expect(ulp(1)).toBe(2 ** -52);
    expect(ulp(2)).toBe(2 ** -51);
    expect(ulp(4)).toBe(2 ** -50);
  });

  it("is the smallest subnormal at zero", () => {
    expect(ulp(0)).toBe(2 ** -1074);
    expect(ulp(0)).toBe(Number.MIN_VALUE);
  });

  it("steps to the adjacent double", () => {
    expect(nextUp(0)).toBe(Number.MIN_VALUE);
    expect(nextDown(0)).toBe(-Number.MIN_VALUE);
    expect(nextUp(1) - 1).toBe(2 ** -52);
    expect(1 - nextDown(1)).toBe(2 ** -53);
  });
});

describe("the gap grows with magnitude", () => {
  it("has 2^52 - 1 doubles strictly between 1 and 2", () => {
    expect(floatsBetween(1, 2)).toBe(2n ** 52n - 1n);
  });

  it("has the same count between 2 and 4", () => {
    expect(floatsBetween(2, 4)).toBe(2n ** 52n - 1n);
  });
});

describe("decimal fractions", () => {
  it("shows 0.1 as the binary fraction it is", () => {
    expect(binaryFraction(0.1, 12)).toBe("0.000110011001");
  });

  it("shows 0.3 exactly as stored", () => {
    expect(binaryFraction(0.3, 8)).toBe("0.01001100");
  });

  it("0.1 + 0.2 misses 0.3 by a tiny amount", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(0.1 + 0.2 - 0.3).toBeCloseTo(5.551115123125783e-17, 30);
    expect(relativeError(0.1 + 0.2, 0.3)).toBeGreaterThan(0);
    expect(relativeError(0.1 + 0.2, 0.3)).toBeLessThan(1e-15);
  });

  it("formats gaps in scientific notation", () => {
    expect(formatGap(2 ** -52)).toContain("10^");
  });
});

describe("integer precision", () => {
  it("stops counting exactly past 2^53", () => {
    expect(2 ** 53 + 1).toBe(2 ** 53);
    expect(2 ** 53 + 2).toBe(2 ** 53 + 2);
  });

  it("has unit ULP at 2^52", () => {
    expect(ulp(2 ** 52)).toBe(1);
  });
});
