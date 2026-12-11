"use client";

import Link from "next/link";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { formatInt } from "@/lib/utils";
import { KeyControls } from "./KeyControls";
import { useRsaKey } from "./store";

function Stat({
  label,
  value,
  note,
  accent,
}: {
  label: string;
  value: number;
  note: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-bg p-4 sm:p-5">
      <dt className="mono-label">{label}</dt>
      <dd
        className="mt-1.5 font-mono text-2xl tabular-nums text-ink"
        style={accent ? { color: "var(--rsa-a)" } : undefined}
      >
        {formatInt(value)}
      </dd>
      <dd className="m-0 mt-1 block font-mono text-[10px] text-faint">
        {note}
      </dd>
    </div>
  );
}

export function Mechanism() {
  const key = useRsaKey();

  return (
    <Beat
      id="mechanism"
      n="03"
      name="Mechanism"
      title="Your key is two primes and one awkward exponent."
    >
      <P>
        Choose two primes. The lock multiplies them into <Num>n</Num>, then
        throws <Num>p</Num> and <Num>q</Num> away. Everything else is derived
        from that product.
      </P>

      <Panel className="flex flex-col gap-7">
        <KeyControls />

        <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="n = p · q" value={key.n} note="public modulus" />
          <Stat label="φ(n)" value={key.phi} note="(p−1)(q−1)" />
          <Stat label="e" value={key.e} note="public exponent" />
          <Stat label="d" value={key.d} note="private exponent" accent />
        </dl>

        <div className="font-mono text-[11px] leading-5 text-faint">
          d = e⁻¹ mod φ(n) · {key.e} × {key.d} mod {key.phi} = 1
        </div>
      </Panel>

      <P>
        <Link
          href="/notes/totient"
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-[var(--rsa-a)]"
        >
          Side note — why φ(n) = (p−1)(q−1)
        </Link>
      </P>

      <Note variant="warning" title="Toy numbers">
        These primes are two digits. Real RSA keys are <Num>617</Num> digits —
        everything on this page is for seeing, never for using.
      </Note>
    </Beat>
  );
}
