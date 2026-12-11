/**
 * Modular arithmetic. Pure, integer-only, no React.
 *
 * Every number is kept below 2^53 by construction: the exhibit's primes cap
 * out at 97, so n ≤ 9409 and intermediate products stay under 8.9e7. That is
 * deliberate — the app must never generate a key large enough to look secure.
 */

/** Non-negative remainder: mod(-1, 12) === 11. */
export function mod(value: number, modulus: number): number {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(modulus) ||
    modulus === 0
  ) {
    return 0;
  }
  const m = Math.abs(Math.trunc(modulus));
  const remainder = Math.trunc(value) % m;
  return remainder < 0 ? remainder + m : remainder;
}

/** m^e mod n by square-and-multiply. */
export function modPow(base: number, exponent: number, modulus: number): number {
  const m = Math.abs(Math.trunc(modulus));
  if (m === 0) return 0;

  let result = 1 % m;
  let b = mod(base, m);
  let e = Math.max(0, Math.trunc(exponent));

  while (e > 0) {
    if (e & 1) result = (result * b) % m;
    b = (b * b) % m;
    e >>= 1;
  }

  return result;
}

/** Greatest common divisor (Euclid). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

export interface ExtendedGcd {
  gcd: number;
  /** a·x + b·y = gcd */
  x: number;
  y: number;
}

/** Extended Euclid: coefficients of Bézout's identity. */
export function extendedGcd(a: number, b: number): ExtendedGcd {
  let oldR = Math.abs(Math.trunc(a));
  let r = Math.abs(Math.trunc(b));
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;

  while (r !== 0) {
    const quotient = Math.floor(oldR / r);
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
    [oldT, t] = [t, oldT - quotient * t];
  }

  return { gcd: oldR, x: oldS, y: oldT };
}

/** The inverse of `value` modulo `modulus`, or null when none exists. */
export function modInverse(value: number, modulus: number): number | null {
  const m = Math.abs(Math.trunc(modulus));
  if (m <= 1) return null;

  const target = mod(value, m);
  const { gcd: divisor, x } = extendedGcd(target, m);
  if (divisor !== 1) return null;

  return mod(x, m);
}

/** Primality by trial division — plenty for two-digit primes. */
export function isPrime(value: number): boolean {
  const n = Math.trunc(value);
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let divisor = 3; divisor * divisor <= n; divisor += 2) {
    if (n % divisor === 0) return false;
  }
  return true;
}

export interface Factorization {
  factor: number;
  cofactor: number;
  /** How many trial divisions the search performed. */
  divisions: number;
}

/**
 * The honest slow way: try every divisor up to √n.
 * Returns null when n has no non-trivial factor (prime or < 4).
 */
export function trialDivision(value: number): Factorization | null {
  const n = Math.trunc(value);
  if (n < 4) return null;
  if (n % 2 === 0) {
    return { factor: 2, cofactor: n / 2, divisions: 1 };
  }

  let divisions = 1; // the even check above
  for (let divisor = 3; divisor * divisor <= n; divisor += 2) {
    divisions += 1;
    if (n % divisor === 0) {
      return { factor: divisor, cofactor: n / divisor, divisions };
    }
  }
  return null;
}
