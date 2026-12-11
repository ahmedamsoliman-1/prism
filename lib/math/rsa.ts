/**
 * Textbook RSA on toy numbers. Pure, tested, and deliberately small.
 *
 * Guard rail: primes are capped at 97, so n ≤ 9409. The exhibit can never
 * generate a key that could be mistaken for secure — and it says so on screen.
 */

import {
  gcd,
  isPrime,
  mod,
  modInverse,
  modPow,
  trialDivision,
} from "./mod";

export const RSA_PRIMES = [
  17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
] as const;

/** The textbook example from the chapter: p=61, q=53, e=17, message "A". */
export const RSA_DEFAULTS = {
  p: 61,
  q: 53,
  e: 17,
  message: 65,
} as const;

export interface RsaKeyPair {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  d: number;
}

export type RsaKeyResult =
  | { ok: true; key: RsaKeyPair }
  | { ok: false; reason: string };

/** φ(n) for a semiprime n = p·q (p ≠ q). */
export function totient(p: number, q: number): number {
  return (p - 1) * (q - 1);
}

/** Build a key from chosen numbers, explaining the first problem it finds. */
export function tryBuildKey(p: number, q: number, e: number): RsaKeyResult {
  if (!Number.isInteger(p) || !isPrime(p)) {
    return { ok: false, reason: "p must be a prime" };
  }
  if (!Number.isInteger(q) || !isPrime(q)) {
    return { ok: false, reason: "q must be a prime" };
  }
  if (p === q) {
    return { ok: false, reason: "p and q must be different primes" };
  }

  const n = p * q;
  const phi = totient(p, q);

  if (!Number.isInteger(e) || e <= 1 || e >= phi) {
    return { ok: false, reason: "e must satisfy 1 < e < φ(n)" };
  }
  if (gcd(e, phi) !== 1) {
    return { ok: false, reason: "e must be coprime with φ(n)" };
  }

  const d = modInverse(e, phi);
  if (d === null) {
    return { ok: false, reason: "e has no inverse modulo φ(n)" };
  }

  return { ok: true, key: { p, q, n, phi, e, d } };
}

const FALLBACK_KEY = (() => {
  const result = tryBuildKey(
    RSA_DEFAULTS.p,
    RSA_DEFAULTS.q,
    RSA_DEFAULTS.e,
  );
  if (!result.ok) {
    throw new Error("Default RSA parameters are invalid");
  }
  return result.key;
})();

/** Always returns a working key: invalid input falls back to the exhibit's. */
export function rsaKey(p: number, q: number, e: number): RsaKeyPair {
  const result = tryBuildKey(p, q, e);
  return result.ok ? result.key : FALLBACK_KEY;
}

/** Public exponents that actually work with this φ(n), smallest first. */
export function validExponents(phi: number): number[] {
  const candidates = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
  return candidates.filter(
    (candidate) => candidate < phi && gcd(candidate, phi) === 1,
  );
}

/** Coerce URL-borne numbers into a key the exhibit can actually use. */
export function resolveKeyParams(
  p: number,
  q: number,
  e: number,
): { p: number; q: number; e: number } {
  const resolvedP = isPrime(p) ? p : RSA_DEFAULTS.p;

  let resolvedQ: number;
  if (isPrime(q) && q !== resolvedP) {
    resolvedQ = q;
  } else {
    const candidate = RSA_PRIMES.find((prime) => prime !== resolvedP);
    resolvedQ = candidate ?? RSA_DEFAULTS.q;
  }

  const phi = totient(resolvedP, resolvedQ);
  const valid = validExponents(phi);
  const resolvedE = valid.includes(e)
    ? e
    : valid.includes(RSA_DEFAULTS.e)
      ? RSA_DEFAULTS.e
      : (valid[0] ?? 3);

  return { p: resolvedP, q: resolvedQ, e: resolvedE };
}

/** c = m^e mod n. Messages outside [0, n) are reduced first. */
export function encryptMessage(message: number, key: RsaKeyPair): number {
  return modPow(mod(message, key.n), key.e, key.n);
}

/** m = c^d mod n. Pass a different exponent to watch decryption fail. */
export function decryptCipher(
  cipher: number,
  key: RsaKeyPair,
  d: number = key.d,
): number {
  return modPow(mod(cipher, key.n), Math.max(1, Math.trunc(d)), key.n);
}

/**
 * Order-of-magnitude factoring time for a d-digit semiprime by trial
 * division: √n ≈ 10^(d/2) divisions at ~10^8 per second in JS.
 * Used by the Wall: it is a scale, not a benchmark.
 */
export function trialDivisionSeconds(
  digits: number,
  operationsPerSecond = 1e8,
): number {
  const d = Math.max(1, digits);
  return 10 ** (d / 2) / operationsPerSecond;
}

/** The factorization of a key's modulus, or null when it is prime. */
export function factorModulus(
  key: RsaKeyPair,
): ReturnType<typeof trialDivision> {
  return trialDivision(key.n);
}
