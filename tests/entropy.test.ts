import { describe, expect, it } from "vitest";
import {
  codeLengths,
  codeTable,
  codingGap,
  compressedBits,
  compressionRatio,
  entropyFromCounts,
  entropyFromProbabilities,
  entropyOf,
  expectedCodeLength,
  fixedBits,
  huffman,
  huffmanCodes,
  symbolCounts,
  totalCount,
} from "@/lib/math/entropy";

const TABLE = [
  { symbol: "A", count: 5 },
  { symbol: "B", count: 2 },
  { symbol: "C", count: 1 },
  { symbol: "D", count: 1 },
];

describe("entropy", () => {
  it("is one bit for a fair coin", () => {
    expect(entropyFromCounts([1, 1])).toBeCloseTo(1, 12);
  });

  it("is log2(n) for a uniform alphabet", () => {
    expect(entropyFromCounts([1, 1, 1, 1])).toBeCloseTo(2, 12);
    expect(entropyFromCounts([1, 1, 1, 1, 1, 1, 1, 1])).toBeCloseTo(3, 12);
  });

  it("drops for a biased coin", () => {
    expect(entropyFromCounts([9, 1])).toBeCloseTo(0.4689955936, 9);
  });

  it("ignores zero-probability symbols", () => {
    expect(entropyFromProbabilities([0.5, 0.5, 0])).toBeCloseTo(1, 12);
    expect(entropyFromCounts([0, 0])).toBe(0);
  });

  it("counts symbols", () => {
    const counts = symbolCounts("ABRACADABRA");
    expect(totalCount(counts)).toBe(11);
    expect(counts.find((entry) => entry.symbol === "A")?.count).toBe(5);
    expect(entropyOf(counts)).toBeCloseTo(2.0404, 3);
  });
});

describe("Huffman", () => {
  it("gives frequent symbols short codes", () => {
    const lengths = codeLengths(TABLE);
    expect(lengths.get("A")).toBe(1);
    expect(lengths.get("B")).toBe(2);
    expect(lengths.get("C")).toBe(3);
    expect(lengths.get("D")).toBe(3);
  });

  it("beats a fixed-width code", () => {
    expect(fixedBits(TABLE)).toBe(18);
    expect(compressedBits(TABLE)).toBe(15);
    expect(compressionRatio(TABLE)).toBeCloseTo(15 / 18, 12);
    expect(expectedCodeLength(TABLE)).toBeCloseTo(15 / 9, 12);
  });

  it("stays within one bit of entropy", () => {
    expect(codingGap(TABLE)).toBeGreaterThanOrEqual(0);
    expect(codingGap(TABLE)).toBeLessThan(1);
  });

  it("handles one symbol and empty input", () => {
    expect(huffman([])).toBeNull();
    const single = huffman([{ symbol: "A", count: 3 }]);
    expect(huffmanCodes(single).get("A")).toBe("0");
  });

  it("emits a readable table", () => {
    const table = codeTable(TABLE);
    expect(table[0]?.symbol).toBe("A");
    expect(table[0]?.code.length).toBe(1);
  });
});
