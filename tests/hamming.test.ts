import { describe, expect, it } from "vitest";
import {
  bitsToWord,
  codeLength,
  dataPositions,
  decode,
  encode,
  flipPosition,
  flipPositions,
  formatBits,
  parityCount,
  positionLabel,
  secdedLength,
  wordToBits,
} from "@/lib/math/hamming";

const DATA_BITS = 16;
const WORD = 0b1011001110001111;
const DATA = wordToBits(WORD, DATA_BITS);

describe("shape of the code", () => {
  it("needs five parity bits for sixteen data bits", () => {
    expect(parityCount(16)).toBe(5);
    expect(codeLength(16)).toBe(21);
    expect(secdedLength(16)).toBe(22);
  });

  it("puts data in the non-power-of-two positions", () => {
    const positions = dataPositions(16);
    expect(positions).toHaveLength(16);
    expect(positions.slice(0, 6)).toEqual([3, 5, 6, 7, 9, 10]);
    expect(positions).not.toContain(1);
    expect(positions).not.toContain(16);
  });

  it("labels positions", () => {
    expect(positionLabel(1, 16)).toBe("p1");
    expect(positionLabel(16, 16)).toBe("p5");
    expect(positionLabel(22, 16)).toBe("overall");
    expect(positionLabel(3, 16)).toBe("d1");
  });
});

describe("encoding and decoding", () => {
  it("round-trips a clean word", () => {
    const code = encode(DATA, DATA_BITS);
    const result = decode(code, DATA_BITS);
    expect(result.data).toEqual(DATA);
    expect(result.errorPosition).toBeNull();
    expect(result.uncorrectable).toBe(false);
    expect(result.syndrome).toBe(0);
    expect(result.parityOk).toBe(true);
    expect(bitsToWord(result.data)).toBe(WORD);
  });

  it("corrects a flip in every position", () => {
    const code = encode(DATA, DATA_BITS);
    for (let position = 1; position <= code.length; position += 1) {
      const broken = flipPosition(code, position);
      const result = decode(broken, DATA_BITS);
      expect(result.errorPosition).toBe(position);
      expect(result.uncorrectable).toBe(false);
      expect(result.data).toEqual(DATA);
    }
  });

  it("flags every double flip as uncorrectable", () => {
    const code = encode(DATA, DATA_BITS);
    const pairs: Array<[number, number]> = [
      [1, 2],
      [3, 5],
      [1, 22],
      [21, 22],
      [7, 16],
    ];
    for (const [a, b] of pairs) {
      const result = decode(flipPositions(code, a, b), DATA_BITS);
      expect(result.uncorrectable).toBe(true);
    }
  });

  it("works as Hamming(7,4) without the overall bit", () => {
    const data = [1, 0, 1, 1];
    const code = encode(data, 4, false);
    expect(code).toHaveLength(7);
    const result = decode(code, 4, false);
    expect(result.data).toEqual(data);
    expect(result.errorPosition).toBeNull();
    expect(decode(flipPosition(code, 5), 4, false).data).toEqual(data);
  });
});

describe("readouts", () => {
  it("formats bits in groups", () => {
    expect(formatBits([1, 0, 1, 1, 0, 0, 1, 1, 1])).toBe("10110011 1");
  });

  it("converts words both ways", () => {
    expect(bitsToWord(wordToBits(WORD, 16))).toBe(WORD);
    expect(wordToBits(1, 8)).toEqual([0, 0, 0, 0, 0, 0, 0, 1]);
  });
});
