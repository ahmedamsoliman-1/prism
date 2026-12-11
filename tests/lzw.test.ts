import { describe, expect, it } from "vitest";
import {
  codePreview,
  decode,
  dictionaryEntries,
  encode,
  stats,
} from "@/lib/math/lzw";

describe("round trips", () => {
  it("encodes the textbook repeat", () => {
    const encoded = encode("ABABABA");
    expect(encoded.alphabet).toEqual(["A", "B"]);
    expect(encoded.codes).toEqual([0, 1, 2, 4]);
    expect(decode(encoded)).toBe("ABABABA");
  });

  it("round-trips prose", () => {
    for (const text of [
      "TOBEORNOTTOBEORTOBEORNOT",
      "banana banana banana",
      "🙂🙂A🙂",
      "",
    ]) {
      expect(decode(encode(text))).toBe(text);
    }
  });

  it("rejects invalid codes", () => {
    expect(() => decode({ codes: [99], alphabet: ["A"] })).toThrow();
  });
});

describe("compression", () => {
  it("beats a fixed byte baseline on repetition", () => {
    const result = stats("TOBEORNOT".repeat(4));
    expect(result.ratio).toBeLessThan(1);
    expect(result.codes).toBeLessThan(result.characters);
  });

  it("can expand incompressible short strings", () => {
    const result = stats("abcdefghij");
    expect(result.ratio).toBeGreaterThan(1);
  });

  it("reports the dictionary and a code preview", () => {
    const encoded = encode("ABABABA");
    expect(codePreview(encoded.codes)).toBe("0 1 2 4");
    expect(dictionaryEntries("ABABABA").map((entry) => entry.code)).toEqual([
      2, 3, 4,
    ]);
  });
});
