import { afterEach, describe, expect, it, vi } from "vitest";
import { PRODUCTION_SITE_URL, siteUrl } from "@/lib/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("siteUrl", () => {
  it("uses NEXT_PUBLIC_SITE_URL and strips a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com/");
    expect(siteUrl()).toBe("https://example.com");
  });

  it("falls back to the production domain when NODE_ENV is production", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(siteUrl()).toBe(PRODUCTION_SITE_URL);
  });

  it("ignores a malformed env value", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url");
    vi.stubEnv("NODE_ENV", "production");
    expect(siteUrl()).toBe(PRODUCTION_SITE_URL);
  });
});
