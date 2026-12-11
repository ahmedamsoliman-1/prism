import { describe, expect, it } from "vitest";
import {
  add,
  bitString,
  fromBitString,
  invert,
  negate,
  signedRange,
  subtract,
  toSigned,
  toUnsigned,
  unsignedRange,
  valueCount,
} from "@/lib/math/twos";

describe("bits and values", () => {
  it("prints all ones for minus one", () => {
    expect(bitString(-1, 8)).toBe("11111111");
    expect(bitString(1, 8)).toBe("00000001");
  });

  it("parses bit strings", () => {
    expect(fromBitString("11111111")).toBe(255);
    expect(fromBitString("0000 0010")).toBe(2);
  });

  it("reads the top bit as a sign", () => {
    expect(toSigned(255, 8)).toBe(-1);
    expect(toSigned(128, 8)).toBe(-128);
    expect(toSigned(127, 8)).toBe(127);
  });

  it("wraps values into range", () => {
    expect(toUnsigned(256, 8)).toBe(0);
    expect(toUnsigned(-1, 8)).toBe(255);
    expect(toUnsigned(-129, 8)).toBe(127);
  });
});

describe("negation and subtraction", () => {
  it("inverts every bit", () => {
    expect(invert(0b00001111, 8)).toBe(0b11110000);
  });

  it("negates by invert and add one", () => {
    expect(negate(1, 8)).toBe(255);
    expect(negate(0, 8)).toBe(0);
    expect(negate(128, 8)).toBe(128);
  });

  it("subtracts by adding the negation", () => {
    expect(subtract(5, 3).signed).toBe(2);
    expect(subtract(3, 5).signed).toBe(-2);
    expect(subtract(0, 1).signed).toBe(-1);
  });
});

describe("wrapping and overflow", () => {
  it("wraps unsigned addition past the top", () => {
    const result = add(255, 1);
    expect(result.raw).toBe(0);
    expect(result.carryOut).toBe(true);
    expect(result.overflow).toBe(false);
  });

  it("detects signed overflow", () => {
    const result = add(127, 1);
    expect(result.signed).toBe(-128);
    expect(result.overflow).toBe(true);
  });

  it("does not flag overflow when signs differ", () => {
    expect(add(127, -1).overflow).toBe(false);
    expect(add(-128, -1).signed).toBe(127);
    expect(add(-128, -1).overflow).toBe(true);
  });

  it("knows both ranges", () => {
    expect(unsignedRange(8)).toEqual({ min: 0, max: 255 });
    expect(signedRange(8)).toEqual({ min: -128, max: 127 });
    expect(valueCount(8)).toBe(256);
    expect(valueCount(16)).toBe(65536);
  });
});

describe("widths", () => {
  it("works at 16 bits", () => {
    expect(add(65535, 1, 16).raw).toBe(0);
    expect(add(65535, 1, 16).carryOut).toBe(true);
    expect(toSigned(65535, 16)).toBe(-1);
  });
});
