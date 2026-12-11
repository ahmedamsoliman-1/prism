import { describe, expect, it } from "vitest";
import { formatDuration, formatInt, joinClasses } from "@/lib/utils";

describe("formatInt", () => {
  it("groups thousands the way the prose shows them", () => {
    expect(formatInt(16_777_216)).toBe("16,777,216");
    expect(formatInt(256)).toBe("256");
    expect(formatInt(0)).toBe("0");
  });

  it("rounds before formatting", () => {
    expect(formatInt(1234.6)).toBe("1,235");
  });
});

describe("formatDuration", () => {
  it("scales from nanoseconds to years", () => {
    expect(formatDuration(1e-8)).toBe("10 ns");
    expect(formatDuration(1e-5)).toBe("10 µs");
    expect(formatDuration(0.25)).toBe("250 ms");
    expect(formatDuration(1)).toBe("1 s");
    expect(formatDuration(90)).toBe("1.5 min");
    expect(formatDuration(3600)).toBe("1 h");
    expect(formatDuration(86400)).toBe("1 day");
    expect(formatDuration(86400 * 365.25)).toBe("1 year");
    expect(formatDuration(86400 * 365.25 * 1000)).toBe("1k years");
  });

  it("handles nonsense", () => {
    expect(formatDuration(-1)).toBe("—");
    expect(formatDuration(Number.NaN)).toBe("—");
  });
});

describe("joinClasses", () => {
  it("drops falsy values", () => {
    expect(joinClasses("a", false, null, undefined, "b")).toBe("a b");
    expect(joinClasses()).toBe("");
  });
});
