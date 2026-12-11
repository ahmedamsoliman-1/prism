/**
 * Fourier series and the DFT. Pure, no React.
 *
 * A square wave is the sum of odd sine harmonics with amplitudes 4/(πn).
 * Adding harmonics sharpens the edges; the overshoot near a jump does not
 * vanish (Gibbs), it only narrows.
 */

export const TAU = Math.PI * 2;

/** Amplitude of harmonic n in the square-wave series; zero for even n. */
export function harmonicAmplitude(n: number): number {
  const k = Math.max(1, Math.trunc(n));
  return k % 2 === 1 ? 4 / (Math.PI * k) : 0;
}

/** The partial Fourier sum of a unit square wave at phase t in [0, 1). */
export function squareWave(t: number, harmonics: number): number {
  const count = Math.max(1, Math.trunc(harmonics));
  let value = 0;
  for (let n = 1; n <= count; n += 2) {
    value += Math.sin(TAU * n * t) / n;
  }
  return (4 / Math.PI) * value;
}

/** The ideal (infinite) square wave: +1 on [0, ½), −1 on [½, 1). */
export function idealSquare(t: number): number {
  const phase = ((t % 1) + 1) % 1;
  return phase < 0.5 ? 1 : -1;
}

export interface Harmonic {
  n: number;
  amplitude: number;
}

/** The harmonics present in a partial square wave, largest first. */
export function harmonics(count: number): Harmonic[] {
  const list: Harmonic[] = [];
  for (let n = 1; n <= Math.max(1, Math.trunc(count)); n += 2) {
    list.push({ n, amplitude: harmonicAmplitude(n) });
  }
  return list;
}

export interface SpectrumBin {
  /** Bin index k, 0..N−1. */
  k: number;
  /** Signed frequency in cycles per sample, −0.5..0.5. */
  frequency: number;
  magnitude: number;
  phase: number;
}

/** The naive O(N²) DFT. N is small on screen; clarity beats speed. */
export function dft(samples: readonly number[]): { re: number[]; im: number[] } {
  const n = samples.length;
  const re = new Array<number>(n).fill(0);
  const im = new Array<number>(n).fill(0);

  for (let k = 0; k < n; k += 1) {
    for (let t = 0; t < n; t += 1) {
      const angle = (-TAU * k * t) / n;
      const value = samples[t] ?? 0;
      re[k] = (re[k] ?? 0) + value * Math.cos(angle);
      im[k] = (im[k] ?? 0) + value * Math.sin(angle);
    }
  }

  return { re, im };
}

/** Magnitude and phase per bin, with frequencies folded to ±0.5. */
export function spectrum(samples: readonly number[]): SpectrumBin[] {
  const n = Math.max(1, samples.length);
  const { re, im } = dft(samples);

  return Array.from({ length: n }, (_, k) => {
    const magnitude = Math.hypot(re[k] ?? 0, im[k] ?? 0);
    const phase = Math.atan2(im[k] ?? 0, re[k] ?? 0);
    const frequency = (k <= n / 2 ? k : k - n) / n;
    return { k, frequency, magnitude, phase };
  });
}

/** Sample a function on [0, 1) at `count` evenly spaced points. */
export function sample(
  fn: (t: number) => number,
  count: number,
): number[] {
  const n = Math.max(2, Math.trunc(count));
  return Array.from({ length: n }, (_, i) => fn(i / n));
}

/** Root mean square, useful for checking a waveform's energy. */
export function rms(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const meanSquare =
    values.reduce((sum, value) => sum + value * value, 0) / values.length;
  return Math.sqrt(meanSquare);
}

/**
 * Peak overshoot of the partial square wave near the jump, as a fraction
 * above 1. The jump is 2, so the classic ~9% of the jump is ~0.179.
 */
export function gibbsOvershoot(harmonicsCount: number): number {
  const count = Math.max(1, Math.trunc(harmonicsCount));
  let peak = 0;
  const steps = 2000;
  for (let i = 0; i < steps; i += 1) {
    const t = i / steps;
    peak = Math.max(peak, squareWave(t, count));
  }
  return Math.max(0, peak - 1);
}

/** Truncate a spectrum to the largest `keep` magnitudes, zeroing the rest. */
export function keepLargest<T extends { magnitude: number }>(
  bins: readonly T[],
  keep: number,
): T[] {
  const sorted = [...bins].sort((a, b) => b.magnitude - a.magnitude);
  const threshold = sorted[Math.max(0, Math.trunc(keep) - 1)]?.magnitude ?? 0;
  return bins.map((bin) =>
    bin.magnitude >= threshold ? bin : { ...bin, magnitude: 0 },
  );
}
