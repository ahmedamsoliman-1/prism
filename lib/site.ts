/** The public base URL, used by metadata, sitemap and robots. */
export const PRODUCTION_SITE_URL = "https://prism.aamsdn.space";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      return new URL(raw).toString().replace(/\/$/, "");
    } catch {
      // fall through
    }
  }
  // Vercel preview/production builds may not have the env set; never ship
  // canonical URLs that point at localhost.
  if (process.env.NODE_ENV === "production") return PRODUCTION_SITE_URL;
  return "http://localhost:3000";
}
