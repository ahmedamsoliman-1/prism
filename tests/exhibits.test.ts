import { describe, expect, it } from "vitest";
import { exhibits, getExhibit } from "@/lib/exhibits";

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
        // In-build chapters are articles on the landing page, not links.
        expect(exhibit.href).toBeNull();
      }
    }
  });

  it("renders from registry order with zero-padded indices", () => {
    exhibits.forEach((exhibit, i) => {
      expect(exhibit.index).toBe(String(i + 1).padStart(2, "0"));
    });
  });

  it("gives every exhibit an accent, a title and a summary", () => {
    for (const exhibit of exhibits) {
      expect(["rsa", "rgb"]).toContain(exhibit.accent);
      expect(exhibit.title.length).toBeGreaterThan(0);
      expect(exhibit.summary.length).toBeGreaterThan(0);
    }
  });
});

describe("getExhibit", () => {
  it("finds exhibits by slug", () => {
    expect(getExhibit("rgb")?.title).toBe("The Spectrum");
    expect(getExhibit("rsa")?.title).toBe("The Lock");
  });

  it("returns undefined for unknown slugs", () => {
    expect(getExhibit("fourier")).toBeUndefined();
  });
});
