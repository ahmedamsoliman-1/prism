/**
 * The exhibit registry: the single source of truth for what Prism contains.
 *
 * Pure data — no React, no DOM. The landing page renders from this list, and
 * tests assert its invariants (unique slugs, no links to unshipped routes).
 */

export type ExhibitAccent = "rsa" | "rgb";

/** "in-build" chapters must never expose an href — no dead links. */
export type ExhibitStatus = "in-build" | "live";

export interface Exhibit {
  /** Flat, semantic slug: /rgb, /rsa — the searchable words. */
  slug: string;
  /** Display order on the landing page, zero-padded. */
  index: string;
  /** Short code for the subject, shown as a mono label. */
  kicker: string;
  title: string;
  summary: string;
  status: ExhibitStatus;
  /** Live route, or null while the chapter is in build. */
  href: string | null;
  accent: ExhibitAccent;
  /** One-line subject note, shown in the card footer. */
  meta: string;
  /** Ship order, shown honestly on the card. */
  ships: string;
}

export const exhibits: readonly Exhibit[] = [
  {
    slug: "rgb",
    index: "01",
    kicker: "RGB",
    title: "The Spectrum",
    summary:
      "A colour is three bytes and a curve. Why #808080 isn't the middle of your screen, and why your CSS fades look muddy.",
    status: "in-build",
    href: null,
    accent: "rgb",
    meta: "Bytes & light",
    ships: "Ships first",
  },
  {
    slug: "rsa",
    index: "02",
    kicker: "RSA",
    title: "The Lock",
    summary:
      "Three numbers keep your bank session alive. This one is about the clock they live on — and the one-way street that makes it hold.",
    status: "in-build",
    href: null,
    accent: "rsa",
    meta: "Clock arithmetic",
    ships: "Ships second",
  },
] as const;

/** Look up an exhibit by slug. Returns undefined for unknown slugs. */
export function getExhibit(slug: string): Exhibit | undefined {
  return exhibits.find((exhibit) => exhibit.slug === slug);
}
