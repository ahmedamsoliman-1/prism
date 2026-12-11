import { describe, expect, it } from "vitest";
import {
  avalanche,
  bytesToHex,
  digestPreview,
  flipBit,
  hammingDistance,
  hexToBytes,
  sha256,
  sha256Hex,
} from "@/lib/math/hash";

describe("SHA-256 known vectors", () => {
  it("hashes the empty string", () => {
    expect(sha256Hex("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("hashes abc", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("hashes the quick brown fox", () => {
    expect(sha256Hex("The quick brown fox jumps over the lazy dog")).toBe(
      "d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592",
    );
  });

  it("hashes bytes and strings identically", () => {
    expect(sha256("abc")).toEqual(sha256([0x61, 0x62, 0x63]));
  });
});

describe("hex helpers", () => {
  it("round-trips bytes", () => {
    const bytes = [0, 15, 16, 255];
    expect(hexToBytes(bytesToHex(bytes))).toEqual(bytes);
  });

  it("previews a digest", () => {
    expect(digestPreview(sha256("abc"), 4)).toBe("ba7816bf");
  });
});

describe("bit flips and avalanche", () => {
  it("flips the top bit of the first byte", () => {
    expect(flipBit([0b10000000], 0)).toEqual([0]);
    expect(flipBit([0], 0)).toEqual([0b10000000]);
    expect(flipBit([0, 0], 8)).toEqual([0, 0b10000000]);
  });

  it("counts differing bits", () => {
    expect(hammingDistance([0b1010], [0b0101])).toBe(4);
    expect(hammingDistance([0xff], [0x00])).toBe(8);
  });

  it("makes about half the digest change for one input bit", () => {
    const result = avalanche([0x61, 0x62, 0x63], 3);
    expect(result.distance).toBeGreaterThan(70);
    expect(result.distance).toBeLessThan(190);
    expect(result.fraction).toBeGreaterThan(0.25);
    expect(result.fraction).toBeLessThan(0.75);
  });

  it("is deterministic", () => {
    const a = avalanche([1, 2, 3], 5);
    const b = avalanche([1, 2, 3], 5);
    expect(a.original).toEqual(b.original);
    expect(a.changed).toEqual(b.changed);
    expect(a.distance).toBe(b.distance);
  });
});
