import { describe, expect, it } from "vitest";
import {
  addChannels,
  binaryToByte,
  byteToBinary,
  byteToHex,
  clampByte,
  contrastGrade,
  contrastRatio,
  contrastRatioRgb,
  hexToRgb,
  intToRgb,
  interpolateLinear,
  interpolateSrgb,
  linearToSrgb,
  multiplyChannels,
  ramp,
  relativeLuminance,
  rgbToBinary,
  rgbToHex,
  rgbToHsl,
  rgbToInt,
  sortByLuminance,
  srgbToLinear,
  type Rgb,
} from "@/lib/math/color";

const BLACK: Rgb = { r: 0, g: 0, b: 0 };
const WHITE: Rgb = { r: 255, g: 255, b: 255 };
const ORANGE: Rgb = { r: 255, g: 119, b: 0 };

describe("byte <-> hex <-> binary", () => {
  it("formats bytes as two hex digits", () => {
    expect(byteToHex(0)).toBe("00");
    expect(byteToHex(119)).toBe("77");
    expect(byteToHex(255)).toBe("ff");
  });

  it("formats bytes as eight bits", () => {
    expect(byteToBinary(0)).toBe("00000000");
    expect(byteToBinary(119)).toBe("01110111");
    expect(byteToBinary(255)).toBe("11111111");
  });

  it("parses binary back to a byte", () => {
    expect(binaryToByte("01110111")).toBe(119);
    expect(binaryToByte("11111111")).toBe(255);
    expect(binaryToByte("not binary")).toBe(0);
  });

  it("parses hex colours, including shorthand", () => {
    expect(hexToRgb("#FF7700")).toEqual(ORANGE);
    expect(hexToRgb("ff7700")).toEqual(ORANGE);
    expect(hexToRgb("#f70")).toEqual(ORANGE);
  });

  it("rejects malformed hex", () => {
    expect(hexToRgb("#ff77")).toBeNull();
    expect(hexToRgb("#ggg000")).toBeNull();
    expect(hexToRgb("")).toBeNull();
  });

  it("formats a colour back to hex", () => {
    expect(rgbToHex(ORANGE)).toBe("#ff7700");
    expect(rgbToHex({ r: 300, g: -20, b: 12.6 })).toBe("#ff000d");
  });

  it("groups three bytes in binary", () => {
    expect(rgbToBinary({ r: 255, g: 119, b: 0 })).toBe(
      "11111111 01110111 00000000",
    );
  });

  it("clamps bytes", () => {
    expect(clampByte(-5)).toBe(0);
    expect(clampByte(300)).toBe(255);
    expect(clampByte(12.6)).toBe(13);
    expect(clampByte(Number.NaN)).toBe(0);
  });
});

describe("packed 24-bit integers", () => {
  it("packs r·2¹⁶ + g·2⁸ + b", () => {
    expect(rgbToInt(ORANGE)).toBe(0xff7700);
    expect(rgbToInt(ORANGE)).toBe(16_742_144);
    expect(rgbToInt(BLACK)).toBe(0);
    expect(rgbToInt(WHITE)).toBe(0xffffff);
  });

  it("unpacks back to the same colour", () => {
    for (const color of [BLACK, WHITE, ORANGE, { r: 1, g: 2, b: 3 }]) {
      expect(intToRgb(rgbToInt(color))).toEqual(color);
    }
  });
});

describe("sRGB transfer curve", () => {
  it("fixes the endpoints", () => {
    expect(srgbToLinear(0)).toBe(0);
    expect(srgbToLinear(1)).toBe(1);
    expect(linearToSrgb(0)).toBe(0);
    expect(linearToSrgb(1)).toBeCloseTo(1, 12);
  });

  it("knows the midpoint: 0.5 sRGB is ~0.214 linear light", () => {
    expect(srgbToLinear(0.5)).toBeCloseTo(0.21404, 4);
    expect(linearToSrgb(0.5)).toBeCloseTo(0.73536, 4);
  });

  it("round-trips a channel", () => {
    for (const c of [0.02, 0.1, 0.4, 0.75, 0.99]) {
      expect(linearToSrgb(srgbToLinear(c))).toBeCloseTo(c, 10);
    }
  });
});

describe("relative luminance (WCAG)", () => {
  it("is 0 for black and 1 for white", () => {
    expect(relativeLuminance(BLACK)).toBeCloseTo(0, 10);
    expect(relativeLuminance(WHITE)).toBeCloseTo(1, 10);
  });

  it("weights green most and blue least", () => {
    const red = relativeLuminance({ r: 255, g: 0, b: 0 });
    const green = relativeLuminance({ r: 0, g: 255, b: 0 });
    const blue = relativeLuminance({ r: 0, g: 0, b: 255 });
    expect(red).toBeCloseTo(0.2126, 10);
    expect(green).toBeCloseTo(0.7152, 10);
    expect(blue).toBeCloseTo(0.0722, 10);
    expect(green).toBeGreaterThan(red);
    expect(red).toBeGreaterThan(blue);
  });

  it("places #808080 at ~0.216 — not halfway", () => {
    expect(relativeLuminance({ r: 128, g: 128, b: 128 })).toBeCloseTo(
      0.21586,
      4,
    );
  });
});

describe("contrast ratio", () => {
  it("is 21:1 for black on white", () => {
    expect(contrastRatioRgb(BLACK, WHITE)).toBeCloseTo(21, 10);
    expect(contrastRatioRgb(WHITE, BLACK)).toBeCloseTo(21, 10);
  });

  it("is 1:1 for a colour against itself", () => {
    expect(contrastRatioRgb(ORANGE, ORANGE)).toBeCloseTo(1, 10);
  });

  it("puts #FF7700 at ~7.89 against black and ~2.66 against white", () => {
    expect(contrastRatioRgb(ORANGE, BLACK)).toBeCloseTo(7.891, 2);
    expect(contrastRatioRgb(ORANGE, WHITE)).toBeCloseTo(2.661, 2);
  });

  it("shows #777777 just failing AA body text on white", () => {
    const ratio = contrastRatioRgb({ r: 119, g: 119, b: 119 }, WHITE);
    expect(ratio).toBeCloseTo(4.477, 2);
    expect(ratio).toBeLessThan(4.5);
    expect(contrastGrade(ratio)).toBe("AA Large");
  });

  it("grades ratios against WCAG thresholds", () => {
    expect(contrastGrade(7.1)).toBe("AAA");
    expect(contrastGrade(7)).toBe("AAA");
    expect(contrastGrade(4.5)).toBe("AA");
    expect(contrastGrade(4.49)).toBe("AA Large");
    expect(contrastGrade(3)).toBe("AA Large");
    expect(contrastGrade(2.99)).toBe("Fail");
  });

  it("is order-independent and clamped", () => {
    expect(contrastRatio(0.2, 0.8)).toBeCloseTo(contrastRatio(0.8, 0.2), 10);
    expect(contrastRatio(0, 0)).toBeCloseTo(1, 10);
  });
});

describe("blending: sRGB vs linear light", () => {
  it("sRGB midpoint of black→white is #808080", () => {
    expect(rgbToHex(interpolateSrgb(BLACK, WHITE, 0.5))).toBe("#808080");
  });

  it("linear midpoint of black→white is #BCBCBC", () => {
    expect(rgbToHex(interpolateLinear(BLACK, WHITE, 0.5))).toBe("#bcbcbc");
  });

  it("clamps the blend parameter", () => {
    expect(rgbToHex(interpolateSrgb(BLACK, WHITE, -1))).toBe("#000000");
    expect(rgbToHex(interpolateSrgb(BLACK, WHITE, 2))).toBe("#ffffff");
  });

  it("builds ramps with both endpoints included", () => {
    const steps = ramp(BLACK, WHITE, 5, "linear");
    expect(steps).toHaveLength(5);
    expect(rgbToHex(steps[0]!)).toBe("#000000");
    expect(rgbToHex(steps[4]!)).toBe("#ffffff");
  });
});

describe("additive and subtractive channels", () => {
  it("red + green light makes yellow", () => {
    expect(
      addChannels({ r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }),
    ).toEqual({ r: 255, g: 255, b: 0 });
  });

  it("adds and clamps", () => {
    expect(
      addChannels({ r: 128, g: 0, b: 0 }, { r: 128, g: 0, b: 0 }),
    ).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("red × green filters subtract to black", () => {
    expect(
      multiplyChannels({ r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }),
    ).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("multiplying by white changes nothing", () => {
    expect(multiplyChannels(ORANGE, WHITE)).toEqual(ORANGE);
  });
});

describe("HSL", () => {
  it("converts #FF7700 to hsl(28, 100%, 50%)", () => {
    const hsl = rgbToHsl(ORANGE);
    expect(hsl.h).toBeCloseTo(28, 0);
    expect(hsl.s).toBeCloseTo(100, 0);
    expect(hsl.l).toBeCloseTo(50, 0);
  });

  it("handles greys (no hue, no saturation)", () => {
    expect(rgbToHsl(WHITE)).toEqual({ h: 0, s: 0, l: 100 });
    expect(rgbToHsl(BLACK)).toEqual({ h: 0, s: 0, l: 0 });
    const grey = rgbToHsl({ r: 128, g: 128, b: 128 });
    expect(grey.s).toBeCloseTo(0, 10);
    expect(grey.l).toBeCloseTo(50.196, 2);
  });

  it("covers the primary hues", () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 }).h).toBeCloseTo(0, 6);
    expect(rgbToHsl({ r: 0, g: 255, b: 0 }).h).toBeCloseTo(120, 6);
    expect(rgbToHsl({ r: 0, g: 0, b: 255 }).h).toBeCloseTo(240, 6);
  });
});

describe("perceived brightness ordering", () => {
  it("sorts by luminance, not by byte value", () => {
    const blue: Rgb = { r: 0, g: 0, b: 255 };
    const red: Rgb = { r: 255, g: 0, b: 0 };
    const yellow: Rgb = { r: 255, g: 255, b: 0 };
    expect(sortByLuminance([blue, yellow, red])).toEqual([
      yellow,
      red,
      blue,
    ]);
  });

  it("does not mutate the input", () => {
    const input: Rgb[] = [
      { r: 0, g: 0, b: 255 },
      { r: 255, g: 255, b: 255 },
    ];
    const copy = [...input];
    sortByLuminance(input);
    expect(input).toEqual(copy);
  });
});
