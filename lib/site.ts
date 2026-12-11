/** The public base URL, used by metadata, sitemap and robots. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      return new URL(raw).toString().replace(/\/$/, "");
    } catch {
      // fall through
    }
  }
  return "http://localhost:3000";
}
