import { describe, expect, it } from "vitest";
import {
  dateDiffers,
  dayLabel,
  formatClock,
  formatOffset,
  instantFromDay,
  localDateKey,
  offsetChange,
  offsetMinutes,
  shiftMinutes,
} from "@/lib/math/timezone";

const JANUARY = new Date(Date.UTC(2026, 0, 15, 12, 0));
const JULY = new Date(Date.UTC(2026, 6, 15, 12, 0));

describe("offsets", () => {
  it("knows whole and fractional offsets", () => {
    expect(offsetMinutes(JANUARY, "UTC")).toBe(0);
    expect(offsetMinutes(JANUARY, "Asia/Kolkata")).toBe(330);
    expect(offsetMinutes(JANUARY, "Asia/Kathmandu")).toBe(345);
    expect(offsetMinutes(JANUARY, "Asia/Tokyo")).toBe(540);
  });

  it("changes with daylight saving", () => {
    expect(offsetMinutes(JANUARY, "America/New_York")).toBe(-300);
    expect(offsetMinutes(JULY, "America/New_York")).toBe(-240);
    expect(offsetMinutes(JANUARY, "Europe/London")).toBe(0);
    expect(offsetMinutes(JULY, "Europe/London")).toBe(60);
    expect(offsetChange("America/New_York", JANUARY, JULY)).toBe(60);
  });

  it("handles the southern hemisphere", () => {
    expect(offsetMinutes(JANUARY, "Australia/Sydney")).toBe(660);
    expect(offsetMinutes(JULY, "Australia/Sydney")).toBe(600);
  });

  it("formats offsets", () => {
    expect(formatOffset(0)).toBe("UTC");
    expect(formatOffset(330)).toBe("+05:30");
    expect(formatOffset(-240)).toBe("−04:00");
  });
});

describe("clocks and dates", () => {
  it("formats the same instant in different zones", () => {
    const instant = new Date(Date.UTC(2026, 0, 1, 0, 0));
    expect(formatClock(instant, "UTC")).toBe("00:00");
    expect(formatClock(instant, "Asia/Tokyo")).toBe("09:00");
  });

  it("can land on a different calendar day", () => {
    const instant = new Date(Date.UTC(2026, 0, 1, 23, 30));
    expect(localDateKey(instant, "UTC")).toBe("2026-01-01");
    expect(localDateKey(instant, "Asia/Tokyo")).toBe("2026-01-02");
    expect(dateDiffers(instant, "UTC", "Asia/Tokyo")).toBe(true);
    expect(dateDiffers(instant, "UTC", "America/New_York")).toBe(false);
  });

  it("builds days and labels", () => {
    expect(instantFromDay(0, 0).toISOString()).toBe("2026-01-01T00:00:00.000Z");
    expect(dayLabel(14)).toBe("Jan 15");
    expect(shiftMinutes(instantFromDay(0, 0), 90).toISOString()).toBe("2026-01-01T01:30:00.000Z");
  });
});
