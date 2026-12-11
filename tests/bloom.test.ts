import { describe, expect, it } from "vitest";
import {
  add,
  bitsForRate,
  emptyBloom,
  falsePositiveRate,
  fillRatio,
  fromItems,
  has,
  hashIndices,
  optimalHashes,
  setBits,
} from "@/lib/math/bloom";

describe("membership", () => {
  it("never has a false negative for an inserted item", () => {
    const filter = fromItems(["apple", "banana", "cherry"], 128, 3);
    for (const item of ["apple", "banana", "cherry"]) {
      expect(has(filter, item)).toBe(true);
    }
  });

  it("says no for most absent items when the filter is empty", () => {
    const filter = emptyBloom(256, 3);
    expect(has(filter, "anything")).toBe(false);
    expect(setBits(filter)).toBe(0);
  });

  it("is deterministic and idempotent", () => {
    const once = add(emptyBloom(64, 3), "hello");
    const twice = add(once, "hello");
    expect(twice.bits).toEqual(once.bits);
    expect(hashIndices("hello", 64, 3)).toEqual(hashIndices("hello", 64, 3));
  });

  it("keeps indices inside the array", () => {
    for (const index of hashIndices("abcdef", 17, 5)) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(17);
    }
  });
});

describe("fill and false positives", () => {
  it("computes the fill ratio", () => {
    const filter = fromItems(["a", "b", "c"], 16, 1);
    expect(fillRatio(filter)).toBeGreaterThan(0);
    expect(fillRatio(filter)).toBeLessThanOrEqual(1);
  });

  it("matches the standard false-positive approximation", () => {
    const rate = falsePositiveRate(100, 1000, 7);
    expect(rate).toBeCloseTo(0.00819, 4);
  });

  it("chooses the optimal number of hashes", () => {
    expect(optimalHashes(1000, 100)).toBe(7);
  });

  it("estimates bits for a target rate", () => {
    const bits = bitsForRate(1000, 0.01);
    expect(bits).toBeGreaterThan(9000);
    expect(bits).toBeLessThan(10000);
  });
});
