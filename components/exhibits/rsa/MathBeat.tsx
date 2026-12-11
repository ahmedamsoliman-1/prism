"use client";

import { useState } from "react";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Equation } from "@/components/kit/Equation";
import { encryptMessage } from "@/lib/math/rsa";
import { formatInt } from "@/lib/utils";
import { useRsaKey, useRsaStore } from "./store";

export function MathBeat() {
  const msg = useRsaStore((state) => state.msg);
  const key = useRsaKey();
  const [highlight, setHighlight] = useState<string | null>(null);

  const cipher = encryptMessage(msg, key);
  const product = key.e * key.d;
  const quotient = (product - 1) / key.phi;

  const rows = [
    {
      id: "n",
      note: "the public modulus — the lock itself",
      value: formatInt(key.n),
      aria: `n equals ${key.p} times ${key.q}`,
      parts: [
        { tex: "n", name: "n" },
        { tex: "=" },
        { tex: `${key.p}`, name: "p" },
        { tex: "\\times" },
        { tex: `${key.q}`, name: "q" },
      ],
    },
    {
      id: "phi",
      note: "how many numbers share no factor with n",
      value: formatInt(key.phi),
      aria: `phi of n equals ${key.p} minus 1 times ${key.q} minus 1`,
      parts: [
        { tex: "\\varphi(n)", name: "phi" },
        { tex: "=" },
        { tex: `(${key.p}-1)`, name: "p" },
        { tex: `(${key.q}-1)`, name: "q" },
      ],
    },
    {
      id: "inverse",
      note: "the line that lets d undo e",
      value: `e·d mod φ = ${(key.e * key.d) % key.phi}`,
      aria: `${key.e} times ${key.d} is congruent to 1 modulo ${key.phi}`,
      parts: [
        { tex: `${key.e}`, name: "e" },
        { tex: "\\cdot" },
        { tex: `${key.d}`, name: "d" },
        { tex: `\\equiv 1 \\pmod{${key.phi}}` },
      ],
    },
    {
      id: "cipher",
      note: "the walk you just did",
      value: formatInt(cipher),
      aria: `${cipher} is congruent to ${msg} to the power ${key.e} modulo ${key.n}`,
      parts: [
        { tex: "c", name: "c" },
        { tex: "\\equiv" },
        { tex: `${msg}`, name: "m" },
        { tex: `^{${key.e}}` },
        { tex: `\\pmod{${key.n}}` },
      ],
    },
  ];

  return (
    <Beat
      id="math"
      n="05"
      name="The math"
      title="Four lines hold the whole lock."
    >
      <P>
        These are the equations behind every number you have touched. Hover a
        term to light it up.
      </P>

      <Panel className="flex flex-col gap-1">
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex flex-col gap-2 rounded-lg px-2 py-3 transition-colors duration-150 hover:bg-[rgba(255,255,255,0.02)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <Equation
                parts={row.parts}
                highlight={highlight}
                onHighlight={setHighlight}
                ariaLabel={row.aria}
              />
              <span className="text-[11px] leading-5 text-faint">
                {row.note}
              </span>
            </div>
            <span className="shrink-0 font-mono text-sm tabular-nums text-muted sm:text-right">
              {row.value}
            </span>
          </div>
        ))}
      </Panel>

      <div className="font-mono text-[11px] leading-5 text-faint">
        {key.e} × {key.d} = {formatInt(product)} ={" "}
        {formatInt(quotient)} × {formatInt(key.phi)} + 1
      </div>

      <Note>
        That is textbook RSA. Every symbol here is a number you chose two beats
        ago — and every value on this page was computed from the same functions
        that have tests.
      </Note>
    </Beat>
  );
}
