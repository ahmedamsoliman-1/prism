"use client";

import { useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { Beat, P } from "@/components/exhibits/blocks";

/** The lock refuses to open. That is the whole point of the chapter. */
export function ColdOpen() {
  const controls = useAnimationControls();
  const reduced = useReducedMotion();
  const [tries, setTries] = useState(0);

  const tryLock = () => {
    setTries((count) => count + 1);
    if (!reduced) {
      void controls.start({
        rotate: [0, -3, 3, -2, 0],
        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
      });
    }
  };

  const caption =
    tries === 0
      ? "the lock is waiting"
      : tries < 3
        ? "still locked"
        : "you can't pick this lock — neither can a computer. that's what the rest of this page explains.";

  return (
    <Beat
      id="cold-open"
      n="01"
      name="Cold open"
      title="Three numbers are holding the door."
    >
      <P>
        Right now, a lock is doing arithmetic for you. No password, no shared
        secret — just three numbers. Click it. It will not open.
      </P>

      <div className="rounded-2xl border border-line bg-panel px-6 py-12">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-8 text-center">
          <motion.button
            type="button"
            animate={controls}
            onClick={tryLock}
            aria-label="Try to open the lock"
            className="flex h-40 w-40 items-center justify-center rounded-[28px] border border-line bg-[rgba(255,255,255,0.02)] text-ink transition-colors duration-200 hover:border-line-strong hover:text-[var(--rsa-a)] focus-visible:outline-2 focus-visible:outline-[var(--rsa-a)] focus-visible:outline-offset-4"
          >
            <svg
              width="90"
              height="90"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="13"
                y="28"
                width="38"
                height="27"
                rx="6"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M22 28v-7a10 10 0 0 1 20 0v7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle
                cx="32"
                cy="40"
                r="3"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M32 43v6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </motion.button>

          <p
            aria-live="polite"
            className="min-h-5 max-w-sm font-mono text-[11px] leading-5 text-faint"
          >
            {caption}
          </p>
        </div>
      </div>

      <P>
        The next beats take the lock apart: the clock it runs on, the numbers
        it keeps, and the one-way street that makes it hold.
      </P>
    </Beat>
  );
}
