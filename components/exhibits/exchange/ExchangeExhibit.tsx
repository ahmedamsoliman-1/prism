"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { Clock } from "@/components/kit/Clock";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  DH_GROUPS,
  discreteLog,
  exchange,
  isGenerator,
  manInTheMiddle,
  privateRange,
} from "@/lib/math/exchange";
import { ExchangeStoreProvider, ExchangeUrlSync, exchangeStoreFromScene, useExchange } from "./store";

function Party({
  name,
  publicValue,
  color,
}: {
  name: string;
  publicValue: number;
  color: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-bg p-4">
      <p className="mono-label" style={{ color }}>{name}</p>
      <p className="font-mono text-[11px] text-faint">
        shouts <span className="text-ink">{publicValue}</span>
      </p>
      <p className="font-mono text-[10px] text-faint">keeps an exponent</p>
    </div>
  );
}

function PublicRoom({
  A,
  B,
  shared,
}: {
  A: number;
  B: number;
  shared: number;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-3">
        <Party name="Alice" publicValue={A} color="var(--a1)" />
        <div className="flex flex-col items-center gap-1 font-mono text-[10px] text-faint">
          <span>public channel</span>
          <span aria-hidden="true">A → B</span>
          <span aria-hidden="true">B → A</span>
        </div>
        <Party name="Bob" publicValue={B} color="var(--a2)" />
      </div>
      <p className="rounded-lg border border-line bg-bg px-3 py-2 text-center font-mono text-[11px] text-muted">
        shared secret = <span className="text-ink">{shared}</span>
      </p>
    </div>
  );
}

function MitmRoom({
  A,
  B,
  aliceSecret,
  bobSecret,
  malloryFromAlice,
  malloryFromBob,
}: {
  A: number;
  B: number;
  aliceSecret: number;
  bobSecret: number;
  malloryFromAlice: number;
  malloryFromBob: number;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--rgb-r)]/40 bg-[color-mix(in_oklab,var(--rgb-r)_5%,transparent)] p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Party name="Alice" publicValue={A} color="var(--a1)" />
        <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--rgb-r)]/40 bg-bg p-3 text-center font-mono text-[10px] text-faint">
          <span className="text-[var(--rgb-r)]">Mallory</span>
          <span>holds two secrets</span>
          <span>{malloryFromAlice} / {malloryFromBob}</span>
        </div>
        <Party name="Bob" publicValue={B} color="var(--a2)" />
      </div>
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
        <div className="bg-bg p-3">
          <p className="mono-label">Alice ↔ Mallory</p>
          <p className="mt-1 font-mono text-sm text-ink">{aliceSecret}</p>
        </div>
        <div className="bg-bg p-3">
          <p className="mono-label">Bob ↔ Mallory</p>
          <p className="mt-1 font-mono text-sm text-ink">{bobSecret}</p>
        </div>
      </div>
      <p className="text-center font-mono text-[10px] text-[var(--rgb-r)]">
        Alice and Bob cannot tell; their secrets do not match.
      </p>
    </div>
  );
}

function ColdOpen() {
  const [traced, setTraced] = useState(false);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="A secret agreed in public.">
      <P>
        Alice and Bob have never met. Every number they exchange is shouted
        across a room. At the end, they share a secret the room cannot compute.
      </P>
      <Panel className="flex flex-col items-center gap-7 px-6 py-10 text-center">
        <div className="flex w-full max-w-lg items-center justify-between gap-4 font-mono text-sm">
          <span className="rounded-lg border border-[var(--a1)] px-4 py-3 text-[var(--a1)]">Alice</span>
          <span className="text-faint" aria-hidden="true">A ⇄ B</span>
          <span className="rounded-lg border border-[var(--a2)] px-4 py-3 text-[var(--a2)]">Bob</span>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setTraced(true)}>
          {traced ? "same secret on both sides" : "trace the exchange"}
        </button>
        <p aria-live="polite" className="min-h-5 max-w-[48ch] font-mono text-[11px] leading-5 text-faint">
          {traced
            ? "A = 8, B = 19, shared = 2. The room saw 8 and 19, not 2."
            : "the room hears two numbers and nothing else"}
        </p>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const gi = useExchange((s) => s.gi);
  const a = useExchange((s) => s.a);
  const set = useExchange((s) => s.set);
  const group = DH_GROUPS[Math.min(gi, DH_GROUPS.length - 1)] ?? DH_GROUPS[0]!;
  const result = exchange(group.p, group.g, a, 15);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="The same clock, pointed at agreement.">
      <P>
        Pick a group and a private exponent. The public value is one modular
        exponentiation — the same clock arithmetic RSA uses. The exponent
        itself never leaves your side.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
          <Clock
            modulus={group.p}
            value={result.A}
            markers={[
              { value: 1, label: "1" },
              { value: result.A, label: "A", color: "var(--a1)" },
            ]}
            ariaLabel={`A clock modulo ${group.p} with Alice's public value ${result.A} marked.`}
            description={`g^a mod p: ${group.g}^${result.a} mod ${group.p} = ${result.A}.`}
          />
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {DH_GROUPS.map((candidate, index) => (
                <button
                  key={candidate.label}
                  type="button"
                  className={`chip transition-colors hover:border-line-strong hover:text-ink ${index === gi ? "text-ink" : ""}`}
                  onClick={() => set("gi", index)}
                >
                  p={candidate.p}, g={candidate.g}
                </button>
              ))}
            </div>
            <Slider
              label="Alice's private exponent"
              value={a}
              min={privateRange(group.p).min}
              max={privateRange(group.p).max}
              onChange={(next) => set("a", next)}
              accent="var(--a1)"
            />
            <StatGrid className="sm:grid-cols-2">
              <Stat label="p / g" value={`${group.p} / ${group.g}`} note={isGenerator(group.g, group.p) ? "g generates the group" : "small subgroup"} />
              <Stat label="A = g^a" value={result.A} note="public" accent />
            </StatGrid>
          </div>
        </div>
        <Readout>
          {group.g}^{result.a} mod {group.p} = {result.A} · {result.a} stays private
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const gi = useExchange((s) => s.gi);
  const a = useExchange((s) => s.a);
  const b = useExchange((s) => s.b);
  const mitm = useExchange((s) => s.mitm);
  const set = useExchange((s) => s.set);
  const group = DH_GROUPS[Math.min(gi, DH_GROUPS.length - 1)] ?? DH_GROUPS[0]!;
  const result = exchange(group.p, group.g, a, b);
  const attack = manInTheMiddle(group.p, group.g, a, b);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Two exponentiations, one secret.">
      <P>
        Alice computes <Num>B^a</Num>; Bob computes <Num>A^b</Num>. Both equal{" "}
        <Num>g^(ab)</Num>, because exponents commute. Neither ever sends the
        other&rsquo;s exponent.
      </P>
      <Panel className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Channel"
            value={mitm ? "mitm" : "honest"}
            options={[
              { value: "honest", label: "Honest" },
              { value: "mitm", label: "Mallory" },
            ]}
            onChange={(next) => set("mitm", next === "mitm")}
          />
          <span className="mono-label">{mitm ? "active attacker" : "public numbers only"}</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Alice's private a" value={a} min={privateRange(group.p).min} max={privateRange(group.p).max} onChange={(next) => set("a", next)} accent="var(--a1)" />
          <Slider label="Bob's private b" value={b} min={privateRange(group.p).min} max={privateRange(group.p).max} onChange={(next) => set("b", next)} accent="var(--a2)" />
        </div>
        {mitm ? (
          <MitmRoom
            A={result.A}
            B={result.B}
            aliceSecret={attack.aliceSecret}
            bobSecret={attack.bobSecret}
            malloryFromAlice={attack.malloryFromAlice}
            malloryFromBob={attack.malloryFromBob}
          />
        ) : (
          <PublicRoom A={result.A} B={result.B} shared={result.shared} />
        )}
        <StatGrid className="sm:grid-cols-4">
          <Stat label="A" value={result.A} note="Alice sends" />
          <Stat label="B" value={result.B} note="Bob sends" />
          <Stat label={mitm ? "Alice's secret" : "B^a"} value={mitm ? attack.aliceSecret : result.sharedA} note={mitm ? "with Mallory" : "Alice computes"} />
          <Stat label={mitm ? "Bob's secret" : "A^b"} value={mitm ? attack.bobSecret : result.sharedB} note={mitm ? "with Mallory" : "Bob computes"} accent />
        </StatGrid>
        <Readout>
          {mitm
            ? `the two secrets differ: ${attack.aliceSecret} ≠ ${attack.bobSecret}; Mallory knows both`
            : `${result.sharedA} = ${result.sharedB} · g^(ab) mod p = ${result.shared}`}
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const gi = useExchange((s) => s.gi);
  const a = useExchange((s) => s.a);
  const b = useExchange((s) => s.b);
  const step = useExchange((s) => s.step);
  const set = useExchange((s) => s.set);
  const group = DH_GROUPS[Math.min(gi, DH_GROUPS.length - 1)] ?? DH_GROUPS[0]!;
  const result = exchange(group.p, group.g, a, b);

  const steps = [
    {
      parts: [
        { tex: "A", name: "A" },
        { tex: "=" },
        { tex: `g^{a} \\bmod p`, name: "exp" },
      ],
      note: `A = ${result.A}`,
    },
    {
      parts: [
        { tex: "B", name: "B" },
        { tex: "=" },
        { tex: `g^{b} \\bmod p`, name: "exp" },
      ],
      note: `B = ${result.B}`,
    },
    {
      parts: [
        { tex: "B^{a}", name: "left" },
        { tex: "=" },
        { tex: "A^{b}", name: "right" },
        { tex: "=" },
        { tex: `g^{ab} \\bmod p`, name: "shared" },
      ],
      note: `both sides get ${result.shared}`,
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Exponents commute; the room cannot invert.">
      <P>
        The public values are two points on the clock. The shared secret is the
        point you reach by applying the other side&rsquo;s exponent.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Diffie–Hellman steps"
          describeStep={(index) => ["Alice", "Bob", "Shared"][index] ?? "Step"}
          autoMs={1700}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const gi = useExchange((s) => s.gi);
  const b = useExchange((s) => s.b);
  const set = useExchange((s) => s.set);
  const group = DH_GROUPS[Math.min(gi, DH_GROUPS.length - 1)] ?? DH_GROUPS[0]!;
  const result = exchange(group.p, group.g, 6, b);
  const attack = discreteLog(result.B, group.g, group.p);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The eavesdropper needs a discrete logarithm.">
      <P>
        The room sees <Num>g</Num>, <Num>p</Num>, <Num>A</Num> and <Num>B</Num>.
        To get the shared secret it must recover an exponent — the discrete
        logarithm. On these toy numbers, brute force finds it.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {DH_GROUPS.map((candidate, index) => (
            <button
              key={candidate.label}
              type="button"
              className={`chip transition-colors hover:border-line-strong hover:text-ink ${index === gi ? "text-ink" : ""}`}
              onClick={() => set("gi", index)}
            >
              p={candidate.p}
            </button>
          ))}
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="public B" value={result.B} note="the room sees this" />
          <Stat label="brute force" value={attack ? `${attack.exponent}` : "not found"} note={attack ? `${attack.attempts} tries` : "subgroup does not contain B"} />
          <Stat label="recovered secret" value={attack ? result.shared : "—"} note="the room's win" accent />
        </StatGrid>
        <Readout>
          On p={group.p}, the search finishes almost instantly. Real systems use a
          2048-bit prime or an elliptic curve, where the same search is infeasible.
        </Readout>
      </Panel>
      <Note variant="warning" title="Toy numbers">
        These groups are small enough to break on screen in milliseconds. A real
        Diffie–Hellman group is hundreds of digits, and the security argument is
        the cost of the discrete log — not the size of the numbers you can see.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="No authentication, no safety.">
      <P>
        Diffie–Hellman gives you a shared secret with whoever you are talking
        to. It does not tell you who that is. An active attacker can sit in the
        middle and run two exchanges.
      </P>
      <Panel className="flex flex-col gap-5">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Alice", "→", "Mallory"],
            ["Mallory", "→", "Bob"],
            ["Mallory", "holds", "both secrets"],
          ].map(([left, arrow, right]) => (
            <div key={`${left}-${right}`} className="rounded-xl border border-line bg-bg p-4 text-center font-mono text-[11px] text-muted">
              <p className="text-ink">{left}</p>
              <p className="my-1 text-faint">{arrow}</p>
              <p>{right}</p>
            </div>
          ))}
        </div>
        <Readout>
          The fix is authentication: signatures, certificates, or a pre-shared
          key. The exchange itself is sound; the identity is the missing piece.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Unauthenticated Diffie–Hellman is vulnerable to a man-in-the-middle.
        Use TLS with certificates, or a PAKE when a password is the only shared
        secret. Never invent a key exchange from scratch.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const gi = useExchange((s) => s.gi);
  const a = useExchange((s) => s.a);
  const b = useExchange((s) => s.b);
  const set = useExchange((s) => s.set);
  const reset = useExchange((s) => s.reset);
  const group = DH_GROUPS[Math.min(gi, DH_GROUPS.length - 1)] ?? DH_GROUPS[0]!;
  const result = exchange(group.p, group.g, a, b);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Pick a group and both private exponents. The public values change; the
        agreement does not.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {DH_GROUPS.map((candidate, index) => (
            <button
              key={candidate.label}
              type="button"
              className={`chip transition-colors hover:border-line-strong hover:text-ink ${index === gi ? "text-ink" : ""}`}
              onClick={() => set("gi", index)}
            >
              {candidate.label}
            </button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Alice a" value={a} min={privateRange(group.p).min} max={privateRange(group.p).max} onChange={(next) => set("a", next)} accent="var(--a1)" />
          <Slider label="Bob b" value={b} min={privateRange(group.p).min} max={privateRange(group.p).max} onChange={(next) => set("b", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="A" value={result.A} />
          <Stat label="B" value={result.B} />
          <Stat label="shared" value={result.shared} accent />
          <Stat label="agrees" value={result.valid ? "yes" : "no"} />
        </StatGrid>
        <button type="button" className="btn btn-ghost self-start" onClick={reset}>
          Reset
        </button>
      </Panel>
    </Beat>
  );
}

export function ExchangeExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => exchangeStoreFromScene(scene));
  return (
    <ExchangeStoreProvider store={store}>
      <ExchangeUrlSync />
      <ExhibitShell slug="exchange">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="exchange" />
      </ExhibitShell>
    </ExchangeStoreProvider>
  );
}
