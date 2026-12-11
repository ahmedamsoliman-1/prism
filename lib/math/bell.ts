/**
 * Sums of independent noise and the bell curve. Pure, no React.
 *
 * A die is uniform. Two dice sum to a triangle. Enough dice and the shape
 * forgets the input and becomes normal — the central limit theorem.
 */

export type Distribution = readonly number[];

/** Convolution of two probability distributions. */
export function convolve(a: Distribution, b: Distribution): number[] {
  if (a.length === 0 || b.length === 0) return [];
  const out = new Array<number>(a.length + b.length - 1).fill(0);

  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      out[i + j] = (out[i + j] ?? 0) + (a[i] ?? 0) * (b[j] ?? 0);
    }
  }
  return out;
}

export interface DiceDistribution {
  /** Possible sums, ascending. */
  sums: number[];
  /** Probability of each sum. */
  probabilities: number[];
}

/** The distribution of the sum of `dice` fair dice with `sides` faces. */
export function diceSum(sides = 6, dice = 1): DiceDistribution {
  const faces = Math.max(2, Math.trunc(sides));
  const count = Math.max(1, Math.trunc(dice));
  let distribution: number[] = new Array<number>(faces).fill(1 / faces);
  for (let i = 1; i < count; i += 1) {
    distribution = convolve(distribution, new Array<number>(faces).fill(1 / faces));
  }

  return {
    sums: distribution.map((_, index) => index + count),
    probabilities: distribution,
  };
}

/** Mean of a distribution whose first value is `offset`. */
export function meanOf(
  probabilities: Distribution,
  offset = 0,
): number {
  return probabilities.reduce(
    (total, probability, index) => total + probability * (index + offset),
    0,
  );
}

/** Variance of a distribution whose first value is `offset`. */
export function varianceOf(
  probabilities: Distribution,
  offset = 0,
): number {
  const mean = meanOf(probabilities, offset);
  return probabilities.reduce((total, probability, index) => {
    const value = index + offset;
    return total + probability * (value - mean) ** 2;
  }, 0);
}

export function stdDevOf(
  probabilities: Distribution,
  offset = 0,
): number {
  return Math.sqrt(varianceOf(probabilities, offset));
}

/** The normal density with the given mean and standard deviation. */
export function normalPdf(
  x: number,
  mean = 0,
  standardDeviation = 1,
): number {
  const sigma = Math.max(1e-9, Math.abs(standardDeviation));
  const z = (x - mean) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/** A cheap normal CDF (Abramowitz–Stegun 7.1.26). */
export function normalCdf(
  x: number,
  mean = 0,
  standardDeviation = 1,
): number {
  const sigma = Math.max(1e-9, Math.abs(standardDeviation));
  const z = (x - mean) / (sigma * Math.sqrt(2));
  const t = 1 / (1 + 0.3275911 * Math.abs(z));
  const erf =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t -
      0.284496736) *
      t +
      0.254829592) *
      t *
      Math.exp(-z * z);
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

/** Binomial probabilities for n trials with probability p. */
export function binomial(n: number, p: number): number[] {
  const trials = Math.max(0, Math.trunc(n));
  const probability = Math.min(1, Math.max(0, p));
  const out: number[] = [];
  let coefficient = 1;

  for (let k = 0; k <= trials; k += 1) {
    out.push(
      coefficient * probability ** k * (1 - probability) ** (trials - k),
    );
    coefficient = (coefficient * (trials - k)) / (k + 1);
  }
  return out;
}

/** Normalise any non-negative weights into probabilities. */
export function normalize(weights: readonly number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + Math.max(0, weight), 0);
  if (total === 0) return weights.map(() => 0);
  return weights.map((weight) => Math.max(0, weight) / total);
}

/** Group samples into `bins` equal-width counts. */
export function histogram(
  values: readonly number[],
  bins = 20,
): { min: number; max: number; counts: number[] } {
  if (values.length === 0) return { min: 0, max: 0, counts: [] };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const count = Math.max(1, Math.trunc(bins));
  const width = (max - min) / count || 1;
  const counts = new Array<number>(count).fill(0);

  for (const value of values) {
    const index = Math.min(count - 1, Math.floor((value - min) / width));
    counts[index] = (counts[index] ?? 0) + 1;
  }
  return { min, max, counts };
}
