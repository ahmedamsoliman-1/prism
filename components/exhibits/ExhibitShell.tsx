import type { ReactNode } from "react";
import { ChapterHeader } from "@/components/layout/ChapterHeader";
import { ExhibitJsonLd } from "@/components/seo/JsonLd";
import { getExhibit } from "@/lib/exhibits";

const BEATS = [
  ["cold-open", "Cold open"],
  ["intuition", "Intuition"],
  ["mechanism", "Mechanism"],
  ["math", "The math"],
  ["reveal", "The reveal"],
  ["how-it-fails", "How it fails"],
  ["sandbox", "Sandbox"],
  ["exit", "Exit"],
] as const;

export function BeatNav() {
  return (
    <nav aria-label="Chapter beats" className="flex flex-wrap gap-x-5 gap-y-2">
      {BEATS.map(([id, label], index) => (
        <a
          key={id}
          href={`#${id}`}
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors duration-150 hover:text-muted"
        >
          {String(index + 1).padStart(2, "0")} {label}
        </a>
      ))}
    </nav>
  );
}

/**
 * The frame every new exhibit shares: registry-driven header, beat index, and
 * the exhibit's accent variables applied locally (`var(--a1)`, `var(--a2)`).
 */
export function ExhibitShell({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const exhibit = getExhibit(slug);
  if (!exhibit) return null;

  return (
    <article className={`accent-${exhibit.accent} pb-28`}>
      <ExhibitJsonLd slug={slug} />
      <ChapterHeader
        index={exhibit.index}
        kicker={exhibit.kicker}
        title={exhibit.title}
        lead={exhibit.lead}
        meta={<BeatNav />}
      />
      {children}
    </article>
  );
}
