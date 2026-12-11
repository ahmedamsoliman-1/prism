import { describe, expect, it } from "vitest";
import {
  dft,
  gibbsOvershoot,
  harmonicAmplitude,
  harmonics,
  idealSquare,
  keepLargest,
  rms,
  sample,
  spectrum,
  squareWave,
  TAU,
} from "@/lib/math/fourier";

describe("the square-wave series", () => {
  it("has amplitudes 4/(pi n) on odd harmonics only", () => {
    expect(harmonicAmplitude(1)).toBeCloseTo(4 / Math.PI, 12);
    expect(harmonicAmplitude(3)).toBeCloseTo(4 / (3 * Math.PI), 12);
    expect(harmonicAmplitude(2)).toBe(0);
  });

  it("approaches the square wave as harmonics grow", () => {
    expect(squareWave(0.25, 101)).toBeCloseTo(1, 1);
    expect(squareWave(0.75, 101)).toBeCloseTo(-1, 1);
    expect(idealSquare(0.25)).toBe(1);
    expect(idealSquare(0.75)).toBe(-1);
  });

  it("lists the harmonics it uses", () => {
    const list = harmonics(7);
    expect(list.map((h) => h.n)).toEqual([1, 3, 5, 7]);
  });

  it("rings near a jump and the overshoot persists", () => {
    const overshoot = gibbsOvershoot(99);
    expect(overshoot).toBeGreaterThan(0.15);
    expect(overshoot).toBeLessThan(0.2);
  });
});

describe("the DFT", () => {
  it("finds the DC bin of a constant signal", () => {
    const { re, im } = dft([1, 1, 1, 1]);
    expect(re[0]).toBeCloseTo(4, 12);
    expect(im[0]).toBeCloseTo(0, 12);
    for (let k = 1; k < 4; k += 1) {
      expect(Math.hypot(re[k] ?? 0, im[k] ?? 0)).toBeCloseTo(0, 12);
    }
  });

  it("puts a sine at its own bin", () => {
    const n = 64;
    const values = sample((t) => Math.sin(TAU * 3 * t), n);
    const bins = spectrum(values);
    expect(bins[3]?.magnitude).toBeCloseTo(n / 2, 8);
    expect(bins[61]?.magnitude).toBeCloseTo(n / 2, 8);
    expect(bins[0]?.magnitude).toBeCloseTo(0, 8);
  });

  it("reports signed frequencies", () => {
    const bins = spectrum([0, 1, 0, -1]);
    expect(bins[1]?.frequency).toBeCloseTo(0.25, 12);
    expect(bins[3]?.frequency).toBeCloseTo(-0.25, 12);
  });

  it("computes RMS", () => {
    expect(rms([1, -1, 1, -1])).toBeCloseTo(1, 12);
    expect(rms([])).toBe(0);
  });

  it("keeps the largest bins", () => {
    const bins = spectrum(sample((t) => Math.sin(TAU * 2 * t), 16));
    const kept = keepLargest(bins, 4);
    expect(kept.filter((bin) => bin.magnitude === 0).length).toBeGreaterThan(0);
  });
});
