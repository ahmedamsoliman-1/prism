import { describe, expect, it } from "vitest";
import {
  apply,
  areaScale,
  basisImages,
  cssMatrix,
  describe as describeMatrix,
  determinant,
  formatNumber,
  IDENTITY,
  inverse,
  isSingular,
  multiply,
  rotation,
  scale,
  shear,
} from "@/lib/math/matrix";

const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 10);

describe("applying a map", () => {
  it("leaves the identity alone", () => {
    expect(apply(IDENTITY, { x: 3, y: -2 })).toEqual({ x: 3, y: -2 });
  });

  it("maps the basis vectors to the columns", () => {
    const map = { a: 2, b: 1, c: -1, d: 3 };
    expect(basisImages(map)).toEqual({
      e1: { x: 2, y: 1 },
      e2: { x: -1, y: 3 },
    });
    expect(apply(map, { x: 1, y: 0 })).toEqual({ x: 2, y: 1 });
    expect(apply(map, { x: 0, y: 1 })).toEqual({ x: -1, y: 3 });
  });

  it("rotates 90 degrees", () => {
    const rot = rotation(90);
    const image = apply(rot, { x: 1, y: 0 });
    near(image.x, 0);
    near(image.y, 1);
    near(determinant(rot), 1);
  });

  it("scales areas by the determinant", () => {
    expect(determinant(scale(2, 3))).toBe(6);
    expect(areaScale(scale(2, 3))).toBe(6);
    expect(determinant(shear(1, 0))).toBe(1);
  });
});

describe("composition and inverses", () => {
  it("composes rotations additively", () => {
    const twice = multiply(rotation(90), rotation(90));
    const image = apply(twice, { x: 1, y: 0 });
    near(image.x, -1);
    near(image.y, 0);
  });

  it("inverts a map", () => {
    const map = { a: 2, b: 1, c: -1, d: 3 };
    const back = inverse(map);
    expect(back).not.toBeNull();
    const product = multiply(back!, map);
    near(product.a, 1);
    near(product.b, 0);
    near(product.c, 0);
    near(product.d, 1);
  });

  it("refuses to invert a collapsed map", () => {
    expect(isSingular(scale(0, 2))).toBe(true);
    expect(inverse(scale(0, 2))).toBeNull();
  });
});

describe("CSS output", () => {
  it("writes the six numbers", () => {
    expect(cssMatrix(IDENTITY)).toBe("matrix(1, 0, 0, 1, 0, 0)");
    expect(cssMatrix({ a: 1, b: 0.5, c: -0.25, d: 2 })).toBe(
      "matrix(1, 0.5, -0.25, 2, 0, 0)",
    );
  });

  it("describes a map", () => {
    expect(describeMatrix(IDENTITY)).toBe("preserves area");
    expect(describeMatrix(scale(0, 1))).toBe("collapses the plane");
    expect(describeMatrix(scale(-1, 1))).toBe("flips orientation");
    expect(describeMatrix(scale(2, 1))).toContain("area");
  });

  it("formats numbers", () => {
    expect(formatNumber(1.2345)).toBe("1.23");
    expect(formatNumber(-0.0001)).toBe("0");
  });
});
