/**
 * Deterministic pseudo-random generators. Pure, no React.
 *
 * A PRNG is a recipe: given the seed, every number is already decided. That is
 * a feature for tests and simulations, and a bug for anything that needs
 * unpredictability. Cryptographic randomness is a different tool.
 */

export type Rng = () => number;

/** mulberry32: small, fast, good enough for the screen. */
export function mulberry32(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** xorshift32: the classic shift-register generator. */
export function xorshift32(seed: number): Rng {
  let state = (seed >>> 0) || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/** Linear congruential generator with an explicit modulus (for period demos). */
export function lcg(
  seed: number,
  a = 1664525,
  c = 1013904223,
  modulus = 4294967296,
): Rng {
  let state = seed >>> 0;
  const m = Math.max(2, Math.trunc(modulus));
  return () => {
    state = (a * state + c) % m;
    return state / m;
  };
}

/** Take `count` values from a generator. */
export function take(rng: Rng, count: number): number[] {
  const n = Math.max(0, Math.trunc(count));
  return Array.from({ length: n }, () => rng());
}

/** Pairs of successive values — the lattice a weak PRNG reveals. */
export function lattice(
  seed: number,
  count: number,
  generator: "mulberry32" | "xorshift32" | "lcg" = "mulberry32",
): Array<{ x: number; y: number }> {
  const rng =
    generator === "xorshift32"
      ? xorshift32(seed)
      : generator === "lcg"
        ? lcg(seed)
        : mulberry32(seed);
  const n = Math.max(0, Math.trunc(count));
  return Array.from({ length: n }, () => ({ x: rng(), y: rng() }));
}

/** Count values into `bins` equal-width buckets on [0, 1). */
export function histogram(values: readonly number[], bins = 10): number[] {
  const count = Math.max(1, Math.trunc(bins));
  const out = new Array<number>(count).fill(0);
  for (const value of values) {
    const index = Math.min(count - 1, Math.max(0, Math.floor(value * count)));
    out[index] = (out[index] ?? 0) + 1;
  }
  return out;
}

/** Pearson chi-square against a uniform distribution. */
export function chiSquareUniform(
  values: readonly number[],
  bins = 10,
): number {
  if (values.length === 0) return 0;
  const counts = histogram(values, bins);
  const expected = values.length / counts.length;
  return counts.reduce(
    (total, observed) => total + (observed - expected) ** 2 / expected,
    0,
  );
}

/** Cycle length of a small LCG, detected by repeating the state. */
export function periodOfLcg(
  seed: number,
  a: number,
  c: number,
  modulus: number,
  limit = 100_000,
): number {
  const m = Math.max(2, Math.trunc(modulus));
  let state = ((seed % m) + m) % m;
  const seen = new Set<number>();
  let steps = 0;

  while (!seen.has(state) && steps < limit) {
    seen.add(state);
    state = (a * state + c) % m;
    steps += 1;
  }
  return steps;
}

/** A stable 32-bit seed from a string (FNV-1a). */
export function seedFromString(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** A short label: "seed 1234". */
export function seedLabel(seed: number): string {
  return `seed ${seed >>> 0}`;
}
