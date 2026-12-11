"use client";

import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Slider } from "@/components/kit/Slider";
import { Wall } from "@/components/kit/Wall";
import { trialDivisionSeconds } from "@/lib/math/rsa";
import { formatDuration } from "@/lib/utils";
import { useRsaKey, useRsaStore } from "./store";

export function Reveal() {
  const digits = useRsaStore((state) => state.digits);
  const set = useRsaStore((state) => state.set);
  const key = useRsaKey();

  const seconds = trialDivisionSeconds(digits);
  const broken = formatDuration(seconds);

  return (
    <Beat
      id="reveal"
      n="06"
      name="The reveal"
      title="Multiplication is a one-way street."
    >
      <P>
        <Num>{key.p} × {key.q}</Num> takes no time at all. Given only{" "}
        <Num>{key.n}</Num>, finding those two primes is the whole problem. The
        gap between those questions is the lock.
      </P>

      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Slider
            label="Key size (digits)"
            value={digits}
            min={4}
            max={64}
            onChange={(next) => set("digits", next)}
            className="max-w-sm"
          />
          <div className="flex flex-col items-end gap-1">
            <span className="mono-label">trial division takes about</span>
            <span className="font-mono text-2xl tabular-nums text-ink">
              {broken}
            </span>
          </div>
        </div>

        <Wall
          digits={digits}
          onPickDigits={(next) => set("digits", next)}
          ariaLabel={`Factoring time rises with key size. At ${digits} digits, trial division takes about ${broken}.`}
          description={`A log-scale chart of time to factor against key size in digits. The current key has ${digits} digits and lands at ${broken}. Click the chart to change the key size.`}
        />
      </Panel>

      <Note variant="warning" title="The wall is real">
        At <Num>6</Num> digits this key falls in{" "}
        <Num>{formatDuration(trialDivisionSeconds(6))}</Num>. At{" "}
        <Num>617</Num> digits — a modern RSA key — the same chart runs off the
        top. Smarter algorithms move the wall; at real sizes they do not remove
        it.
      </Note>
    </Beat>
  );
}
