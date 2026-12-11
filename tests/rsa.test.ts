import { describe, expect, it } from "vitest";
import {
  RSA_DEFAULTS,
  RSA_PRIMES,
  decryptCipher,
  encryptMessage,
  factorModulus,
  resolveKeyParams,
  rsaKey,
  totient,
  trialDivisionSeconds,
  tryBuildKey,
  validExponents,
} from "@/lib/math/rsa";
import { modPow } from "@/lib/math/mod";

describe("totient", () => {
  it("is (p−1)(q−1) for a semiprime", () => {
    expect(totient(61, 53)).toBe(3120);
    expect(totient(17, 19)).toBe(288);
  });
});

describe("tryBuildKey", () => {
  it("builds the textbook key", () => {
    const result = tryBuildKey(61, 53, 17);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.key).toEqual({
      p: 61,
      q: 53,
      n: 3233,
      phi: 3120,
      e: 17,
      d: 2753,
    });
  });

  it("refuses non-primes", () => {
    expect(tryBuildKey(60, 53, 17).ok).toBe(false);
    expect(tryBuildKey(61, 54, 17).ok).toBe(false);
  });

  it("refuses p === q", () => {
    const result = tryBuildKey(61, 61, 17);
    expect(result.ok).toBe(false);
  });

  it("refuses exponents that share a factor with φ(n)", () => {
    expect(tryBuildKey(61, 53, 2).ok).toBe(false); // gcd(2, 3120) = 2
    expect(tryBuildKey(61, 53, 3).ok).toBe(false); // gcd(3, 3120) = 3
    expect(tryBuildKey(61, 53, 5).ok).toBe(false); // gcd(5, 3120) = 5
  });

  it("refuses out-of-range exponents", () => {
    expect(tryBuildKey(61, 53, 1).ok).toBe(false);
    expect(tryBuildKey(61, 53, 3120).ok).toBe(false);
  });
});

describe("rsaKey", () => {
  it("passes valid input through", () => {
    expect(rsaKey(61, 53, 17).n).toBe(3233);
  });

  it("falls back to the exhibit key for invalid input", () => {
    const key = rsaKey(60, 60, 2);
    expect(key.n).toBeGreaterThan(0);
    expect(key.d).toBeGreaterThan(0);
    expect(key.p).not.toBe(key.q);
  });
});

describe("validExponents", () => {
  it("includes 17 for φ(3233) and excludes its factors", () => {
    const valid = validExponents(3120);
    expect(valid).toContain(17);
    expect(valid).toContain(7);
    expect(valid).not.toContain(2);
    expect(valid).not.toContain(3);
    expect(valid).not.toContain(5);
    for (const e of valid) {
      expect(e).toBeLessThan(3120);
    }
  });
});

describe("resolveKeyParams", () => {
  it("keeps a valid triple untouched", () => {
    expect(resolveKeyParams(61, 53, 17)).toEqual({ p: 61, q: 53, e: 17 });
  });

  it("replaces an invalid prime and a duplicate", () => {
    const resolved = resolveKeyParams(60, 61, 17);
    expect(resolved.p).toBe(61);
    expect(resolved.q).not.toBe(61);
  });

  it("replaces an invalid exponent with a valid one", () => {
    const resolved = resolveKeyParams(61, 53, 2);
    expect(resolved.e).not.toBe(2);
    expect([7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]).toContain(
      resolved.e,
    );
  });
});

describe("encrypt and decrypt", () => {
  const key = rsaKey(61, 53, 17);

  it("matches the textbook ciphertext", () => {
    expect(encryptMessage(65, key)).toBe(2790);
    expect(decryptCipher(2790, key)).toBe(65);
  });

  it("round-trips printable ASCII", () => {
    for (let code = 32; code <= 126; code++) {
      const cipher = encryptMessage(code, key);
      expect(decryptCipher(cipher, key)).toBe(code);
    }
  });

  it("round-trips every prime pair with its first valid exponent", () => {
    const primes = [...RSA_PRIMES];
    for (let i = 0; i < primes.length; i++) {
      for (let j = i + 1; j < primes.length; j++) {
        const p = primes[i]!;
        const q = primes[j]!;
        const e = validExponents(totient(p, q))[0];
        expect(e).toBeDefined();
        const result = tryBuildKey(p, q, e ?? 3);
        expect(result.ok).toBe(true);
        if (!result.ok) continue;
        const cipher = encryptMessage(RSA_DEFAULTS.message, result.key);
        expect(decryptCipher(cipher, result.key)).toBe(RSA_DEFAULTS.message);
      }
    }
  });

  it("produces garbage with the wrong private exponent", () => {
    const cipher = encryptMessage(65, key);
    const wrong = decryptCipher(cipher, key, key.d + 2);
    expect(wrong).not.toBe(65);
    expect(wrong).toBeGreaterThanOrEqual(0);
    expect(wrong).toBeLessThan(key.n);
  });

  it("satisfies e·d ≡ 1 (mod φ)", () => {
    expect((key.e * key.d) % key.phi).toBe(1);
    expect(modPow(key.e * key.d, 1, key.phi)).toBe(1);
  });
});

describe("factoring", () => {
  it("factors the textbook modulus", () => {
    const result = factorModulus(rsaKey(61, 53, 17));
    expect(result).not.toBeNull();
    expect(result?.factor).toBe(53);
    expect(result?.cofactor).toBe(61);
  });

  it("estimates trial-division time by digit count", () => {
    expect(trialDivisionSeconds(6)).toBeCloseTo(1e-5, 12);
    expect(trialDivisionSeconds(12)).toBeCloseTo(1e-2, 12);
    expect(trialDivisionSeconds(24)).toBeCloseTo(10_000, 9);
  });
});
