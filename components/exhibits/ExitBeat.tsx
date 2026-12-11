import Link from "next/link";
import { Beat, P } from "@/components/exhibits/blocks";
import { Quiz } from "@/components/kit/Quiz";
import { getExhibit, nextExhibit } from "@/lib/exhibits";
import { quizzes } from "@/lib/quizzes";

/**
 * The exit beat, generated from the registry: three takeaways, a sibling in
 * the same series, and the next live chapter in reading order.
 */
export function ExitBeat({ slug }: { slug: string }) {
  const exhibit = getExhibit(slug);
  if (!exhibit) return null;

  const sibling = exhibit.related
    .map((related) => getExhibit(related))
    .find((related): related is NonNullable<typeof related> => Boolean(related));
  const next = nextExhibit(slug);
  const quiz = quizzes[slug];

  return (
    <Beat id="exit" n="08" name="Exit" title="Three lines to remember.">
      <ol className="m-0 flex max-w-[60ch] list-none flex-col gap-4 p-0">
        {exhibit.takeaways.map((line, index) => (
          <li key={line} className="flex items-baseline gap-4">
            <span className="mono-label">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-lg leading-7 text-ink">{line}</span>
          </li>
        ))}
      </ol>

      {quiz ? <Quiz data={quiz} /> : null}

      <div className="mt-2 grid max-w-3xl gap-3 sm:grid-cols-2">
        {sibling ? (
          <Link
            href={`/${sibling.slug}`}
            className="group flex flex-col gap-1 rounded-2xl border border-line bg-panel p-5 transition-colors duration-200 hover:border-line-strong"
          >
            <span className="mono-label">Same series · {exhibit.series}</span>
            <span className="mt-1 text-[15px] text-ink">{sibling.title}</span>
            <span className="text-sm leading-6 text-muted">
              {sibling.meta}
            </span>
          </Link>
        ) : null}

        {next ? (
          <Link
            href={`/${next.slug}`}
            className="group flex flex-col gap-1 rounded-2xl border border-line bg-panel p-5 transition-colors duration-200 hover:border-line-strong"
          >
            <span className="mono-label">Next exhibit</span>
            <span className="mt-1 text-[15px] text-ink">
              {next.title} — {next.kicker}
            </span>
            <span className="text-sm leading-6 text-muted">{next.meta}</span>
          </Link>
        ) : null}
      </div>

      <P>
        Or head back to{" "}
        <Link
          href="/exhibits"
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-[var(--a1)]"
        >
          the exhibit index
        </Link>{" "}
        and pick your next detour.
      </P>
    </Beat>
  );
}
