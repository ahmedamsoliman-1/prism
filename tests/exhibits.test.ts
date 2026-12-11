import { describe, expect, it } from "vitest";
import {
  exhibits,
  getExhibit,
  liveExhibits,
  nextExhibit,
  seriesOrder,
} from "@/lib/exhibits";

const ACCENTS = [
  "rgb",
  "rsa",
  "bytes",
  "evidence",
  "signals",
  "structure",
  "chance",
];

describe("exhibit registry", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = exhibits.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("never links to a chapter that has not shipped", () => {
    for (const exhibit of exhibits) {
      if (exhibit.status === "live") {
        expect(exhibit.href).toBe(`/${exhibit.slug}`);
      } else {
        expect(exhibit.href).toBeNull();
      }
    }
  });

  it("renders from registry order with zero-padded indices", () => {
    exhibits.forEach((exhibit, i) => {
      expect(exhibit.index).toBe(String(i + 1).padStart(2, "0"));
    });
  });

  it("gives every exhibit a full contract", () => {
    for (const exhibit of exhibits) {
      expect(ACCENTS).toContain(exhibit.accent);
      expect(seriesOrder).toContain(exhibit.series);
      expect(["starter", "deep"]).toContain(exhibit.difficulty);
      expect(exhibit.title.length).toBeGreaterThan(0);
      expect(exhibit.summary.length).toBeGreaterThan(0);
      expect(exhibit.description.length).toBeGreaterThan(0);
      expect(exhibit.lead.length).toBeGreaterThan(0);
      expect(exhibit.time).toMatch(/\d/);
      expect(exhibit.takeaways).toHaveLength(3);
    }
  });

  it("points `related` at real exhibits, with a sibling in the same series", () => {
    for (const exhibit of exhibits) {
      const targets = exhibit.related.map((related) => getExhibit(related));
      for (const target of targets) expect(target).toBeDefined();
      expect(
        targets.some((target) => target?.series === exhibit.series),
      ).toBe(true);
    }
  });

  it("has twenty live chapters across six series", () => {
    expect(liveExhibits).toHaveLength(20);
    expect(new Set(exhibits.map((exhibit) => exhibit.series))).toEqual(
      new Set(seriesOrder),
    );
  });
});

describe("lookups", () => {
  it("finds exhibits by slug", () => {
    expect(getExhibit("rgb")?.title).toBe("The Spectrum");
    expect(getExhibit("rsa")?.title).toBe("The Lock");
    expect(getExhibit("fourier")?.title).toBe("The Square Wave");
    expect(getExhibit("twos-complement")?.title).toBe("All Ones Is Minus One");
  });

  it("returns undefined for unknown slugs", () => {
    expect(getExhibit("quaternion")).toBeUndefined();
  });

  it("wraps the next exhibit around the registry", () => {
    expect(nextExhibit("rgb")?.slug).toBe("rsa");
    expect(nextExhibit("random")?.slug).toBe("bloom");
    expect(nextExhibit("compression")?.slug).toBe("rgb");
    expect(nextExhibit("nope")).toBeUndefined();
  });
});
