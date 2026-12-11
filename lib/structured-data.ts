import type { Exhibit } from "@/lib/exhibits";
import { siteUrl } from "@/lib/site";

/** schema.org LearningResource for one exhibit. */
export function exhibitJsonLd(exhibit: Exhibit): Record<string, unknown> {
  const base = siteUrl();
  const minutes = Number.parseInt(exhibit.time, 10) || 10;
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: `${exhibit.title} — Prism`,
    description: exhibit.description,
    url: `${base}/${exhibit.slug}`,
    learningResourceType: "Interactive exhibit",
    educationalLevel: exhibit.difficulty,
    timeRequired: `PT${minutes}M`,
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: "Prism",
      url: base,
    },
    about: exhibit.series,
    keywords: [exhibit.kicker, exhibit.series, exhibit.meta].join(", "),
  };
}

/** schema.org WebSite with the site search action. */
export function siteJsonLd(): Record<string, unknown> {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Prism",
    url: base,
    description:
      "Interactive exhibits that make hidden math visible: floats, UTF-8, RSA, RGB, hashes, Fourier and more.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
