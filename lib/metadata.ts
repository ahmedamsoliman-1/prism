import type { Metadata } from "next";
import { getExhibit } from "@/lib/exhibits";

/** Shared metadata for every exhibit page, OG card included. */
export function exhibitMetadata(slug: string): Metadata {
  const exhibit = getExhibit(slug);
  if (!exhibit) return {};

  const ogImage = `/og?slug=${encodeURIComponent(exhibit.slug)}`;
  const alt = `${exhibit.title} — Prism`;

  return {
    title: exhibit.title,
    description: exhibit.description,
    alternates: { canonical: `/${exhibit.slug}` },
    openGraph: {
      type: "website",
      siteName: "Prism",
      title: alt,
      description: exhibit.description,
      url: `/${exhibit.slug}`,
      images: [{ url: ogImage, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: alt,
      description: exhibit.description,
      images: [ogImage],
    },
  };
}
