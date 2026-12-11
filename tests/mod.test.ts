import { describe, expect, it } from "vitest";
import {
  extendedGcd,
  gcd,
  isPrime,
  mod,
  modInverse,
  modPow,
  trialDivision,
} from "@/lib/math/mod";

describe("mod", () => {
  it("returns a non-negative remainder", () => {
    expect(mod(35, 12)).toBe(11);
    expect(mod(-1, 12)).toBe(11);
    expect(mod(12, 12)).toBe(0);
    expect(mod(0, 7)).toBe(0);
  });

  it("survives a zero modulus", () => {
    expect(mod(5, 0)).toBe(0);
    expect(mod(Number.NaN, 7)).toBe(0);
  });
});

describe("modPow (square-and-multiply)", () => {
  it("matches the classic textbook example", () => {
    expect(modPow(65, 17, 3233)).toBe(2790);
    expect(modPow(2790, 2753, 3233)).toBe(65);
  });

  it("handles small cases", () => {
    expect(modPow(2, 10, 1000)).toBe(24);
    expect(modPow(7, 5, 12)).toBe(7); // 16807 mod 12
    expect(modPow(5, 0, 7)).toBe(1);
    expect(modPow(0, 5, 7)).toBe(0);
    expect(modPow(2, 3, 1)).toBe(0);
  });

  it("agrees with brute force over a range", () => {
    for (let base = 0; base < 20; base++) {
      for (let exponent = 0; exponent < 12; exponent++) {
        const modulus = 97;
        let expected = 1 % modulus;
        for (let i = 0; i < exponent; i++) {
          expected = (expected * base) % modulus;
        }
        expect(modPow(base, exponent, modulus)).toBe(expected);
      }
    }
  });
});

describe("gcd and extended Euclid", () => {
  it("computes gcd", () => {
    expect(gcd(17, 3120)).toBe(1);
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(0, 9)).toBe(9);
    expect(gcd(0, 0)).toBe(0);
  });

  it("returns Bézout coefficients", () => {
    const { gcd: divisor, x, y } = extendedGcd(240, 46);
    expect(divisor).toBe(2);
    expect(240 * x + 46 * y).toBe(2);
  });
});

describe("modInverse", () => {
  it("finds the textbook private exponent", () => {
    expect(modInverse(17, 3120)).toBe(2753);
    expect((17 * 2753) % 3120).toBe(1);
  });

  it("returns null when the inverse does not exist", () => {
    expect(modInverse(2, 4)).toBeNull();
    expect(modInverse(6, 9)).toBeNull();
    expect(modInverse(3, 1)).toBeNull();
  });

  it("always satisfies e·d ≡ 1 (mod φ)", () => {
    for (const e of [3, 7, 11, 13, 19, 23]) {
      const d = modInverse(e, 3120);
      if (d !== null) {
        expect((e * d) % 3120).toBe(1);
      }
    }
  });
});

describe("isPrime", () => {
  it("knows the small primes", () => {
    expect(isPrime(2)).toBe(true);
    expect(isPrime(17)).toBe(true);
    expect(isPrime(53)).toBe(true);
    expect(isPrime(61)).toBe(true);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(0)).toBe(false);
    expect(isPrime(57)).toBe(false);
    expect(isPrime(3233)).toBe(false);
  });
});

describe("trialDivision", () => {
  it("factors the textbook modulus, smallest factor first", () => {
    expect(trialDivision(3233)).toEqual({
      factor: 53,
      cofactor: 61,
      divisions: 27,
    });
  });

  it("returns null for primes and tiny numbers", () => {
    expect(trialDivision(97)).toBeNull();
    expect(trialDivision(3)).toBeNull();
  });

  it("finds even factors immediately", () => {
    expect(trialDivision(100)).toEqual({
      factor: 2,
      cofactor: 50,
      divisions: 1,
    });
  });
});
