import type { MetadataRoute } from "next";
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
      url: `${base}/rgb`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/rsa`,
      changeFrequency: "monthly",
      priority: 0.9,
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
