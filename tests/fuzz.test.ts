import { describe, expect, it } from "vitest";
import { encodeUtf8, decodeUtf8 } from "@/lib/math/utf8";
import {
  decode as decodeLzw,
  encode as encodeLzw,
} from "@/lib/math/lzw";
import {
  bitsToWord,
  decode as decodeHamming,
  encode as encodeHamming,
  flipPosition,
  wordToBits,
} from "@/lib/math/hamming";
import { dct2, idct2, mse, BLOCK } from "@/lib/math/dct";
import { fromItems, has } from "@/lib/math/bloom";
import { mulberry32 } from "@/lib/math/random";

function randomBlock(seed: number): number[][] {
  const rng = mulberry32(seed);
  return Array.from({ length: BLOCK }, () =>
    Array.from({ length: BLOCK }, () => Math.round(rng() * 255)),
  );
}

const PALETTE = [
  "a", "Z", "0", " ", "é", "ß", "€", "→", "中", "ع", "😀", "🙂", "𝄞",
];

describe("UTF-8 fuzz", () => {
  it("round-trips random strings", () => {
    const rng = mulberry32(11);
    for (let i = 0; i < 200; i += 1) {
      const length = 1 + Math.floor(rng() * 20);
      let text = "";
      for (let j = 0; j < length; j += 1) {
        text += PALETTE[Math.floor(rng() * PALETTE.length)] ?? "a";
      }
      expect(decodeUtf8(encodeUtf8(text))).toBe(text);
    }
  });
});

describe("LZW fuzz", () => {
  it("round-trips random text", () => {
    const rng = mulberry32(22);
    for (let i = 0; i < 100; i += 1) {
      const length = Math.floor(rng() * 80);
      let text = "";
      for (let j = 0; j < length; j += 1) {
        text += PALETTE[Math.floor(rng() * PALETTE.length)] ?? "a";
      }
      expect(decodeLzw(encodeLzw(text))).toBe(text);
    }
  });
});

describe("Hamming fuzz", () => {
  it("round-trips every 16-bit word", () => {
    for (let word = 0; word < 65536; word += 1) {
      const code = encodeHamming(wordToBits(word, 16), 16);
      const result = decodeHamming(code, 16);
      expect(result.data).toEqual(wordToBits(word, 16));
      expect(bitsToWord(result.data)).toBe(word);
    }
  });

  it("corrects every random single flip", () => {
    const rng = mulberry32(33);
    for (let i = 0; i < 500; i += 1) {
      const word = Math.floor(rng() * 65536);
      const code = encodeHamming(wordToBits(word, 16), 16);
      const position = 1 + Math.floor(rng() * code.length);
      const result = decodeHamming(flipPosition(code, position), 16);
      expect(result.errorPosition).toBe(position);
      expect(bitsToWord(result.data)).toBe(word);
    }
  });
});

describe("DCT fuzz", () => {
  it("round-trips random blocks", () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const block = randomBlock(seed);
      const rebuilt = idct2(dct2(block));
      expect(mse(block, rebuilt)).toBeLessThan(1e-12);
    }
  });
});

describe("Bloom fuzz", () => {
  it("never has a false negative", () => {
    const items = Array.from({ length: 300 }, (_, i) => `item-${i}`);
    const filter = fromItems(items, 128, 4);
    for (const item of items) expect(has(filter, item)).toBe(true);
  });
});
