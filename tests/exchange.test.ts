import { describe, expect, it } from "vitest";
import {
  clampPrivate,
  DH_GROUPS,
  discreteLog,
  exchange,
  exchangeLabel,
  isGenerator,
  manInTheMiddle,
  orderOf,
  privateRange,
  publicValue,
} from "@/lib/math/exchange";

describe("the textbook exchange", () => {
  it("agrees on 2 for p=23, g=5, a=6, b=15", () => {
    const result = exchange(23, 5, 6, 15);
    expect(result.A).toBe(8);
    expect(result.B).toBe(19);
    expect(result.sharedA).toBe(2);
    expect(result.sharedB).toBe(2);
    expect(result.shared).toBe(2);
    expect(result.valid).toBe(true);
  });

  it("always agrees across every group", () => {
    for (const group of DH_GROUPS) {
      const result = exchange(group.p, group.g, 7, 11);
      expect(result.valid).toBe(true);
      expect(result.sharedA).toBe(result.sharedB);
    }
  });

  it("labels the exchange", () => {
    expect(exchangeLabel(exchange(23, 5, 6, 15))).toBe("8, 19 -> 2");
  });
});

describe("public and private values", () => {
  it("clamps private exponents", () => {
    expect(clampPrivate(0, 23)).toBe(1);
    expect(clampPrivate(99, 23)).toBe(21);
    expect(privateRange(23)).toEqual({ min: 1, max: 21 });
  });

  it("computes public values by modular exponentiation", () => {
    expect(publicValue(5, 6, 23)).toBe(8);
    expect(publicValue(5, 15, 23)).toBe(19);
  });
});

describe("man in the middle", () => {
  it("gives each side a different secret", () => {
    const attack = manInTheMiddle(23, 5, 6, 15);
    expect(attack.equal).toBe(false);
    expect(attack.malloryFromAlice).toBe(attack.aliceSecret);
    expect(attack.malloryFromBob).toBe(attack.bobSecret);
  });
});

describe("the attack", () => {
  it("recovers the private exponent by brute force", () => {
    expect(discreteLog(19, 5, 23)).toEqual({ exponent: 15, attempts: 16 });
  });

  it("finds the order of a generator", () => {
    expect(orderOf(5, 23)).toBe(22);
    expect(isGenerator(5, 23)).toBe(true);
    expect(isGenerator(4, 23)).toBe(false);
  });

  it("returns null when the target is impossible", () => {
    expect(discreteLog(0, 5, 23)).toBeNull();
  });
});
