import { describe, expect, it } from "vitest";
import { formatInt, joinClasses } from "@/lib/utils";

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

describe("joinClasses", () => {
  it("drops falsy values", () => {
    expect(joinClasses("a", false, null, undefined, "b")).toBe("a b");
    expect(joinClasses()).toBe("");
  });
});
