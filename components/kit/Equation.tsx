"use client";

import katex from "katex";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { joinClasses } from "@/lib/utils";

export interface TexPart {
  tex: string;
  /** Name used for hover highlighting and change animation. */
  name?: string;
}

export interface EquationProps {
  parts: readonly TexPart[];
  /** Name of the term to highlight, controlled from outside. */
  highlight?: string | null;
  onHighlight?: (name: string | null) => void;
  /** Changes remount named terms, animating them into place. */
  motionKey?: string | number;
  /** Plain-text reading of the whole equation. */
  ariaLabel?: string;
  className?: string;
}

function renderTex(tex: string): string {
  return katex.renderToString(tex, {
    throwOnError: false,
    displayMode: false,
  });
}

/**
 * KaTeX with named terms. Each part renders independently so a term can be
 * highlighted from outside (hover a term, or a slider elsewhere on the page).
 */
export function Equation({
  parts,
  highlight = null,
  onHighlight,
  motionKey,
  ariaLabel,
  className,
}: EquationProps) {
  const reduced = useReducedMotion();
  const rendered = useMemo(
    () =>
      parts.map((part) => ({
        name: part.name,
        html: renderTex(part.tex),
      })),
    [parts],
  );

  return (
    <span
      role={ariaLabel ? "math" : undefined}
      aria-label={ariaLabel}
      className={joinClasses("kit-eq", className)}
    >
      {rendered.map((part, index) => {
        const interactive = Boolean(part.name && onHighlight);
        const active = part.name !== undefined && part.name === highlight;
        const termClassName = joinClasses(
          "kit-term",
          part.name ? "kit-term-named" : undefined,
          active && "kit-term-active",
        );
        const handlers = interactive
          ? {
              onMouseEnter: () => onHighlight?.(part.name ?? null),
              onMouseLeave: () => onHighlight?.(null),
              onFocus: () => onHighlight?.(part.name ?? null),
              onBlur: () => onHighlight?.(null),
            }
          : {};

        if (motionKey !== undefined && part.name) {
          return (
            <motion.span
              key={`${part.name}:${String(motionKey)}`}
              className={termClassName}
              aria-hidden={ariaLabel ? "true" : undefined}
              tabIndex={interactive ? 0 : undefined}
              initial={reduced ? false : { opacity: 0.35, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              dangerouslySetInnerHTML={{ __html: part.html }}
              {...handlers}
            />
          );
        }

        return (
          <span
            key={`${part.name ?? "part"}:${index}`}
            className={termClassName}
            aria-hidden={ariaLabel ? "true" : undefined}
            tabIndex={interactive ? 0 : undefined}
            dangerouslySetInnerHTML={{ __html: part.html }}
            {...handlers}
          />
        );
      })}
    </span>
  );
}

export interface EquationStep {
  parts: readonly TexPart[];
  note?: string;
}

export interface EquationStepsProps {
  steps: readonly EquationStep[];
  index: number;
  onChange?: (index: number) => void;
  highlight?: string | null;
  onHighlight?: (name: string | null) => void;
  className?: string;
}

/**
 * A stack of equations where the active line is chosen by the step player.
 * Changed terms animate in as the step changes.
 */
export function EquationSteps({
  steps,
  index,
  onChange,
  highlight,
  onHighlight,
  className,
}: EquationStepsProps) {
  return (
    <ol className={joinClasses("m-0 flex list-none flex-col gap-1.5 p-0", className)}>
      {steps.map((step, stepIndex) => {
        const active = stepIndex === index;
        return (
          <li key={stepIndex}>
            <button
              type="button"
              data-active={active}
              aria-current={active ? "step" : undefined}
              onClick={() => onChange?.(stepIndex)}
              className="kit-eq-row w-full text-left"
            >
              <span className="mono-label w-6 shrink-0 pt-1">
                {String(stepIndex + 1).padStart(2, "0")}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <Equation
                  parts={step.parts}
                  highlight={highlight}
                  onHighlight={onHighlight}
                  motionKey={active ? index : undefined}
                />
                {step.note ? (
                  <span className="text-xs leading-5 text-faint">
                    {step.note}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
