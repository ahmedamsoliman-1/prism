"use client";

import { useId, useState } from "react";
import type { QuizQuestion } from "@/lib/quizzes";
import { joinClasses } from "@/lib/utils";

/**
 * One question, immediate feedback, no score and no storage.
 * A wrong answer is information, not a failure; "Try again" is always there.
 */
export function Quiz({ data }: { data: QuizQuestion }) {
  const [selected, setSelected] = useState<number | null>(null);
  const questionId = useId();
  const answered = selected !== null;
  const correct = selected === data.answer;

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <p className="mono-label">Check yourself · no score, no tracking</p>
      <h3 id={questionId} className="mt-3 max-w-[48ch] text-[1.0625rem] font-medium leading-7 text-ink">
        {data.question}
      </h3>

      <div
        role="group"
        aria-labelledby={questionId}
        className="mt-5 grid gap-2"
      >
        {data.options.map((option, index) => {
          const isSelected = selected === index;
          const isAnswer = answered && index === data.answer;
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => setSelected(index)}
              className={joinClasses(
                "flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-6 transition-colors",
                !answered && "border-line text-muted hover:border-line-strong hover:text-ink",
                answered && isAnswer && "border-[var(--a1)] bg-[color-mix(in_oklab,var(--a1)_10%,transparent)] text-ink",
                answered && isSelected && !isAnswer && "border-[var(--rgb-r)] bg-[color-mix(in_oklab,var(--rgb-r)_10%,transparent)] text-ink",
                answered && !isSelected && !isAnswer && "border-line text-faint",
              )}
            >
              <span className="mt-0.5 font-mono text-[10px] text-faint">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option}</span>
              {answered && isAnswer ? (
                <span className="ml-auto font-mono text-[10px] text-[var(--a1)]">correct</span>
              ) : null}
              {answered && isSelected && !isAnswer ? (
                <span className="ml-auto font-mono text-[10px] text-[var(--rgb-r)]">not this</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4">
        {answered ? (
          <div className="flex flex-col gap-3">
            <p className={joinClasses("text-sm leading-6", correct ? "text-[var(--a1)]" : "text-[var(--rgb-r)]")}>
              {correct ? "Yes — that is the mechanism." : "Not quite. The answer is highlighted."}
            </p>
            <p className="max-w-[60ch] text-sm leading-6 text-muted">{data.explanation}</p>
            <button
              type="button"
              className="btn btn-ghost self-start"
              onClick={() => setSelected(null)}
            >
              Try again
            </button>
          </div>
        ) : (
          <p className="text-[11px] leading-5 text-faint">
            Pick one. The explanation appears either way.
          </p>
        )}
      </div>
    </div>
  );
}
