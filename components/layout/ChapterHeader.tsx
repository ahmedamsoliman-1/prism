import type { ReactNode } from "react";
import { PrintButton } from "./PrintButton";

export interface ChapterHeaderProps {
  index: string;
  kicker: string;
  title: string;
  lead: ReactNode;
  meta?: ReactNode;
}

/** The top of an exhibit: what it is, why it's here, how long it takes. */
export function ChapterHeader({
  index,
  kicker,
  title,
  lead,
  meta,
}: ChapterHeaderProps) {
  return (
    <header data-chapter-header className="container-page pb-12 pt-14 sm:pt-20">
      <p className="eyebrow">
        Exhibit {index} · {kicker}
      </p>
      <h1 className="chapter-title mt-4 max-w-[18ch]">{title}</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">{lead}</p>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div>{meta}</div>
        <PrintButton />
      </div>
    </header>
  );
}
