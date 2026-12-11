import type { MetadataRoute } from "next";
import { liveExhibits } from "@/lib/exhibits";
import { notes } from "@/lib/notes";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();

  return [
    {
      url: `${base}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${base}/exhibits`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...liveExhibits.map((exhibit) => ({
      url: `${base}/${exhibit.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${base}/search`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/notes`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/about`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    ...notes.map((note) => ({
      url: `${base}/notes/${note.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
