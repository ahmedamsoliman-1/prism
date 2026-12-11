import type { ReactNode } from "react";
import { BeatLabel } from "@/components/layout/BeatLabel";
import { joinClasses } from "@/lib/utils";

export function P({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={joinClasses(
        "max-w-[64ch] text-[15px] leading-7 text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function Lead({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={joinClasses(
        "max-w-[48rem] text-lg leading-8 text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** A numeral, hex value or key: always monospace, always ink. */
export function Num({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.92em] text-ink">{children}</span>;
}

export type NoteVariant = "insight" | "warning" | "never";

const NOTE_LABELS: Record<NoteVariant, string> = {
  insight: "Insight",
  warning: "Careful",
  never: "Never in production",
};

export function Note({
  variant = "insight",
  title,
  children,
}: {
  variant?: NoteVariant;
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className={`note note-${variant}`}>
      <p className="note-title">{title ?? NOTE_LABELS[variant]}</p>
      <div className="max-w-[60ch] text-sm leading-6 text-muted">
        {children}
      </div>
    </aside>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={joinClasses(
        "rounded-2xl border border-line bg-panel p-5 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface BeatProps {
  id: string;
  /** Display number: "01". */
  n: string;
  name: string;
  title?: string;
  children: ReactNode;
  className?: string;
}

/** One beat of the chapter anatomy: label, optional heading, content. */
export function Beat({ id, n, name, title, children, className }: BeatProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-label`}
      className={joinClasses(
        "scroll-mt-20 border-t border-line py-16 sm:py-20",
        className,
      )}
    >
      <div className="container-page">
        <BeatLabel id={`${id}-label`} n={n} name={name} />
        {title ? (
          <h2 className="beat-title mt-4 max-w-[26ch]">{title}</h2>
        ) : null}
        <div className="mt-6 flex flex-col gap-6">{children}</div>
      </div>
    </section>
  );
}
