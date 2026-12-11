import { describe, expect, it } from "vitest";
import {
  buildHref,
  defaultValues,
  parseParams,
  serializeParams,
  type ParamSpecs,
} from "@/lib/url-state";

const SPECS = {
  r: { kind: "int", default: 255, min: 0, max: 255 },
  g: { kind: "int", default: 119, min: 0, max: 255 },
  b: { kind: "int", default: 0, min: 0, max: 255 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
  mode: {
    kind: "enum",
    default: "srgb",
    values: ["srgb", "linear"],
  },
  swatch: { kind: "bool", default: false },
  ord: {
    kind: "string",
    default: "012345",
    pattern: /^[0-5]{6}$/,
  },
} satisfies ParamSpecs;

describe("defaultValues", () => {
  it("fills every parameter with its default", () => {
    expect(defaultValues(SPECS)).toEqual({
      r: 255,
      g: 119,
      b: 0,
      step: 0,
      mode: "srgb",
      swatch: false,
      ord: "012345",
    });
  });
});

describe("parseParams", () => {
  it("parses a query string", () => {
    expect(parseParams(SPECS, "?r=1&g=2&b=3&step=2&mode=linear")).toMatchObject({
      r: 1,
      g: 2,
      b: 3,
      step: 2,
      mode: "linear",
    });
  });

  it("accepts URLSearchParams and Next's searchParams object", () => {
    const fromSearchParams = new URLSearchParams("r=10&mode=linear");
    expect(parseParams(SPECS, fromSearchParams).r).toBe(10);
    expect(
      parseParams(SPECS, { r: "20", mode: "linear", b: ["30", "40"] }),
    ).toMatchObject({ r: 20, b: 30, mode: "linear" });
  });

  it("clamps integers into range", () => {
    expect(parseParams(SPECS, "r=999").r).toBe(255);
    expect(parseParams(SPECS, "r=-4").r).toBe(0);
    expect(parseParams(SPECS, "step=7").step).toBe(2);
  });

  it("falls back to defaults for garbage", () => {
    expect(parseParams(SPECS, "r=abc").r).toBe(255);
    expect(parseParams(SPECS, "r=").r).toBe(255);
    expect(parseParams(SPECS, "mode=sepia").mode).toBe("srgb");
    expect(parseParams(SPECS, "ord=999999").ord).toBe("012345");
  });

  it("parses booleans explicitly", () => {
    expect(parseParams(SPECS, "swatch=1").swatch).toBe(true);
    expect(parseParams(SPECS, "swatch=true").swatch).toBe(true);
    expect(parseParams(SPECS, "swatch=0").swatch).toBe(false);
    expect(parseParams(SPECS, "swatch=maybe").swatch).toBe(false);
  });

  it("ignores unknown parameters", () => {
    const parsed = parseParams(SPECS, "utm_source=twitter&r=5");
    expect(parsed.r).toBe(5);
    expect(Object.keys(parsed).sort()).toEqual(Object.keys(SPECS).sort());
  });
});

describe("serializeParams", () => {
  it("omits defaults, producing a clean URL", () => {
    expect(serializeParams(SPECS, defaultValues(SPECS))).toBe("");
  });

  it("keeps only what changed, in spec order", () => {
    const values = {
      ...defaultValues(SPECS),
      r: 0,
      mode: "linear" as const,
      swatch: true,
    };
    expect(serializeParams(SPECS, values)).toBe("r=0&mode=linear&swatch=1");
  });

  it("round-trips through parse", () => {
    const values = {
      ...defaultValues(SPECS),
      r: 12,
      g: 200,
      b: 7,
      step: 2,
      mode: "linear" as const,
      swatch: true,
      ord: "543210",
    };
    const query = serializeParams(SPECS, values);
    expect(parseParams(SPECS, query)).toEqual(values);
  });

  it("clamps integers while serializing, omitting clamped defaults", () => {
    const values = {
      ...defaultValues(SPECS),
      r: 300,
      g: 500,
      step: 9,
    };
    expect(serializeParams(SPECS, values)).toBe("g=255&step=2");
  });

  it("percent-encodes values", () => {
    const specs = {
      q: { kind: "string", default: "" },
    } satisfies ParamSpecs;
    expect(serializeParams(specs, { q: "a b&c" })).toBe("q=a%20b%26c");
  });
});

describe("buildHref", () => {
  it("returns a bare path for defaults", () => {
    expect(buildHref("/rgb", SPECS, defaultValues(SPECS))).toBe("/rgb");
  });

  it("adds the query string when needed", () => {
    expect(
      buildHref("/rgb", SPECS, {
        ...defaultValues(SPECS),
        r: 0,
        b: 255,
      }),
    ).toBe("/rgb?r=0&b=255");
  });
});
