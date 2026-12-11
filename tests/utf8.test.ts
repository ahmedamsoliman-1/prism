import { describe, expect, it } from "vitest";
import {
  boundaries,
  byteClass,
  codePointLabel,
  decodeUtf8,
  encodeCodePoint,
  encodeUtf8,
  formatBytes,
  inspect,
  resyncFrom,
  truncateToBoundary,
  utf8Length,
} from "@/lib/math/utf8";

describe("byte classes", () => {
  it("recognises ASCII, leads and continuations", () => {
    expect(byteClass(0x41)).toEqual({ kind: "ascii", length: 1 });
    expect(byteClass(0xc3)).toEqual({ kind: "lead", length: 2 });
    expect(byteClass(0xe2)).toEqual({ kind: "lead", length: 3 });
    expect(byteClass(0xf0)).toEqual({ kind: "lead", length: 4 });
    expect(byteClass(0x9f)).toEqual({ kind: "continuation", length: 0 });
  });

  it("rejects the invalid range", () => {
    expect(byteClass(0xc0).kind).toBe("invalid");
    expect(byteClass(0xf5).kind).toBe("invalid");
  });
});

describe("encoding", () => {
  it("encodes ASCII in one byte", () => {
    expect(encodeUtf8("A")).toEqual([0x41]);
  });

  it("encodes two-byte characters", () => {
    expect(encodeUtf8("é")).toEqual([0xc3, 0xa9]);
  });

  it("encodes three-byte characters", () => {
    expect(encodeUtf8("€")).toEqual([0xe2, 0x82, 0xac]);
  });

  it("encodes an emoji in four bytes", () => {
    expect(encodeUtf8("😀")).toEqual([0xf0, 0x9f, 0x98, 0x80]);
  });

  it("labels code points", () => {
    expect(codePointLabel(0x1f600)).toBe("U+1F600");
  });

  it("sums byte lengths", () => {
    expect(utf8Length("hé😀")).toBe(7);
  });
});

describe("decoding", () => {
  it("round-trips mixed text", () => {
    const text = "hé € 😀";
    expect(decodeUtf8(encodeUtf8(text))).toBe(text);
  });

  it("replaces truncated sequences byte by byte", () => {
    expect(decodeUtf8([0xe2, 0x82])).toBe("\uFFFD\uFFFD");
  });

  it("replaces overlong encodings", () => {
    expect(decodeUtf8([0xc0, 0xaf])).toBe("\uFFFD\uFFFD");
  });

  it("inspects characters as bytes", () => {
    const [emoji] = inspect("😀");
    expect(emoji?.bytes).toEqual([0xf0, 0x9f, 0x98, 0x80]);
    expect(emoji?.hex).toBe("F0 9F 98 80");
    expect(emoji?.codePoint).toBe(0x1f600);
  });
});

describe("self-synchronisation", () => {
  const bytes = encodeUtf8("A😀B");

  it("finds every character start", () => {
    expect(boundaries(bytes)).toEqual([0, 1, 5]);
  });

  it("resyncs past continuation bytes", () => {
    expect(resyncFrom(bytes, 2)).toBe(5);
    expect(resyncFrom(bytes, 0)).toBe(0);
  });

  it("truncates without splitting a character", () => {
    const emoji = encodeUtf8("😀");
    expect(truncateToBoundary(emoji, 3)).toEqual([]);
    expect(truncateToBoundary(emoji, 2)).toEqual([]);
    expect(truncateToBoundary(emoji, 4)).toEqual(emoji);
    expect(truncateToBoundary(encodeUtf8("AB😀"), 5)).toEqual(
      encodeUtf8("AB"),
    );
  });

  it("formats bytes as uppercase hex", () => {
    expect(formatBytes([0, 15, 255])).toBe("00 0F FF");
  });
});

describe("code point edges", () => {
  it("replaces surrogate halves", () => {
    expect(encodeCodePoint(0xd800)).toEqual([0xef, 0xbf, 0xbd]);
  });

  it("replaces out-of-range points", () => {
    expect(encodeCodePoint(0x110000)).toEqual([0xef, 0xbf, 0xbd]);
  });
});
