import { describe, expect, it } from "vitest";
import {
  formatSlope,
  localApproximation,
  numericDerivative,
  oneSidedSlopes,
  presetById,
  secantSlope,
  secantThrough,
  tangentLine,
  zoomWindow,
} from "@/lib/math/calculus";

const square = (x: number) => x * x;
const dSquare = (x: number) => 2 * x;

describe("numeric derivative", () => {
  it("finds the slope of x² at 3", () => {
    expect(numericDerivative(square, 3, 1e-5)).toBeCloseTo(6, 8);
  });

  it("is accurate for a central difference", () => {
    const h = 1e-4;
    const error = Math.abs(numericDerivative(square, 3, h) - 6);
    expect(error).toBeLessThan(1e-7);
  });

  it("has no derivative at a corner", () => {
    const slopes = oneSidedSlopes(Math.abs, 0);
    expect(slopes.left).toBeCloseTo(-1, 6);
    expect(slopes.right).toBeCloseTo(1, 6);
  });
});

describe("presets", () => {
  it("knows the cubic and its derivative", () => {
    const cubic = presetById("cubic");
    expect(cubic.f(3)).toBe(18);
    expect(cubic.derivative(3)).toBe(24);
    expect(numericDerivative(cubic.f, 3, 1e-6)).toBeCloseTo(24, 6);
  });

  it("falls back to the cubic for unknown ids", () => {
    expect(presetById("nope").id).toBe("cubic");
  });
});

describe("secants and tangents", () => {
  it("computes the secant slope across an interval", () => {
    expect(secantSlope(square, 1, 3)).toBe(4);
  });

  it("builds the tangent line", () => {
    const line = tangentLine(square, dSquare, 3);
    expect(line.slope).toBe(6);
    expect(line.at(3)).toBe(9);
    expect(line.at(4)).toBe(15);
  });

  it("builds a symmetric secant", () => {
    const line = secantThrough(square, 3, 0.5);
    expect(line.slope).toBeCloseTo(6, 12);
    expect(line.at(4)).toBeCloseTo(15.25, 12);
  });
});

describe("local linearity", () => {
  it("gets better as the window shrinks", () => {
    const coarse = localApproximation(square, dSquare, 3, 0.5);
    const fine = localApproximation(square, dSquare, 3, 0.01);
    expect(fine.error).toBeLessThan(coarse.error);
    expect(fine.relativeError).toBeLessThan(coarse.relativeError);
  });

  it("halves a zoom window", () => {
    const zoomed = zoomWindow(1, 4, 2);
    expect(zoomed.span).toBe(2);
    expect(zoomed.min).toBe(0);
    expect(zoomed.max).toBe(2);
  });

  it("formats slopes", () => {
    expect(formatSlope(24)).toBe("24");
    expect(formatSlope(0.5)).toBe("0.5");
    expect(formatSlope(-0.004)).toBe("0");
  });
});
