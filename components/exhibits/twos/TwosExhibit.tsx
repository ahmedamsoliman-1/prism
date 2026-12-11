"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { BitGrid } from "@/components/kit/BitGrid";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  add,
  bitString,
  negate,
  signedRange,
  subtract,
  toSigned,
  toUnsigned,
  unsignedRange,
  valueCount,
} from "@/lib/math/twos";
import { TwosStoreProvider, TwosUrlSync, twosStoreFromScene, useTwos } from "./store";

function NumberCircle({ raw }: { raw: number }) {
  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2 + 6;
    const radius = Math.min(width, height) * 0.34;
    const angleFor = (value: number) =>
      -Math.PI / 2 + (value / 256) * Math.PI * 2;

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let value = 0; value < 256; value += 16) {
      const angle = angleFor(value);
      const inner = radius - (value % 64 === 0 ? 10 : 5);
      ctx.strokeStyle =
        value === 0 || value === 128
          ? "rgba(251,191,36,0.8)"
          : "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.moveTo(cx + inner * Math.cos(angle), cy + inner * Math.sin(angle));
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.stroke();
    }

    const marks = [
      { value: 0, label: "0" },
      { value: 64, label: "64" },
      { value: 127, label: "127" },
      { value: 128, label: "-128" },
      { value: 192, label: "-64" },
      { value: 255, label: "-1" },
    ];
    ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const mark of marks) {
      const angle = angleFor(mark.value);
      const x = cx + (radius + 24) * Math.cos(angle);
      const y = cy + (radius + 24) * Math.sin(angle);
      ctx.fillStyle = "rgba(138,144,162,0.9)";
      ctx.fillText(mark.label, x, y);
    }

    const end = angleFor(raw);
    ctx.strokeStyle = "rgba(251,191,36,0.9)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, end, false);
    ctx.stroke();

    const px = cx + radius * Math.cos(end);
    const py = cy + radius * Math.sin(end);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(232,234,240,0.95)";
    ctx.font = "500 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`raw ${raw} = ${toSigned(raw)} signed`, 18, 24);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 9}
      ariaLabel={`A circle of 256 byte values with ${raw} marked; signed value ${toSigned(raw)}.`}
      description={`The byte ${raw} sits at ${toSigned(raw)} on the signed circle.`}
    />
  );
}

function ColdOpen() {
  const signed = useTwos((s) => s.signed);
  const set = useTwos((s) => s.set);
  const raw = 255;
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="All ones is minus one.">
      <P>
        Eight switches, all on. The same bits can mean <Num>255</Num> or{" "}
        <Num>−1</Num>. Which one is true depends on who is reading.
      </P>
      <Panel className="flex flex-col items-center gap-6 px-6 py-12 text-center">
        <div className="flex gap-1.5" aria-hidden="true">
          {bitString(raw, 8).split("").map((bit, index) => (
            <span
              key={index}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--a1)] bg-[color-mix(in_oklab,var(--a1)_16%,transparent)] font-mono text-lg text-ink"
            >
              {bit}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => set("signed", !signed)}
        >
          read as {signed ? "unsigned (255)" : "signed (−1)"}
        </button>
        <p aria-live="polite" className="font-mono text-[12px] text-faint">
          {signed ? "signed: −1" : "unsigned: 255"} · the bits did not change
        </p>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const x = useTwos((s) => s.x);
  const signed = useTwos((s) => s.signed);
  const set = useTwos((s) => s.set);
  return (
    <Beat id="intuition" n="02" name="Intuition" title="The top switch is the sign.">
      <P>
        Flip the switches. The unsigned value simply counts. The signed reading
        treats the top bit as negative weight — <Num>−128</Num> — and adds the
        rest.
      </P>
      <Panel className="flex flex-col gap-6">
        <Segmented
          label="Reading"
          value={signed ? "signed" : "unsigned"}
          options={[
            { value: "signed", label: "Signed" },
            { value: "unsigned", label: "Unsigned" },
          ]}
          onChange={(next) => set("signed", next === "signed")}
        />
        <BitGrid
          value={x}
          onChange={(next) => set("x", next)}
          label="Byte value"
          accent="var(--a1)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="unsigned" value={x} note="0 … 255" />
          <Stat label="signed" value={toSigned(x)} note="−128 … 127" accent={signed} />
          <Stat label="hex" value={`0x${x.toString(16).toUpperCase().padStart(2, "0")}`} note="same bits" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const x = useTwos((s) => s.x);
  const y = useTwos((s) => s.y);
  const op = useTwos((s) => s.op);
  const set = useTwos((s) => s.set);
  const result = op === "add" ? add(x, y) : subtract(x, y);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="One adder, two operations.">
      <P>
        Pick two bytes and an operation. Subtraction is not a second circuit:
        the CPU flips the second operand, adds one, and runs the same adder.
      </P>
      <Panel className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Operation"
            value={op}
            options={[
              { value: "add", label: "a + b" },
              { value: "sub", label: "a − b" },
            ]}
            onChange={(next) => set("op", next)}
          />
          <span className="font-mono text-[11px] text-faint">
            {bitString(x)} {op === "add" ? "+" : "−"} {bitString(y)}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-5">
            <div>
              <p className="mono-label mb-2">a = {toSigned(x)}</p>
              <BitGrid value={x} onChange={(next) => set("x", next)} label="First byte" accent="var(--a1)" />
            </div>
            <div>
              <p className="mono-label mb-2">b = {toSigned(y)}</p>
              <BitGrid value={y} onChange={(next) => set("y", next)} label="Second byte" accent="var(--a2)" />
            </div>
          </div>
          <div className="flex flex-col justify-center gap-4">
            <div className="rounded-xl border border-line bg-bg p-4 font-mono text-[13px] leading-7 text-muted">
              <p>{bitString(x)}</p>
              <p>
                <span className="text-[var(--a1)]">{op === "add" ? "+" : "−"}</span>{" "}
                {op === "add" ? bitString(y) : bitString(negate(y))}
              </p>
              <p className="border-t border-line pt-1 text-ink">= {bitString(result.raw)}</p>
            </div>
            <StatGrid className="sm:grid-cols-2">
              <Stat label="raw" value={result.raw} note="unsigned result" />
              <Stat label="signed" value={result.signed} note="what C sees" accent />
              <Stat label="carry out" value={result.carryOut ? "1" : "0"} note="bit 8" />
              <Stat label="overflow" value={result.overflow ? "yes" : "no"} note="signed only" />
            </StatGrid>
          </div>
        </div>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useTwos((s) => s.step);
  const set = useTwos((s) => s.set);
  const x = useTwos((s) => s.x);
  const y = useTwos((s) => s.y);

  const steps = [
    {
      parts: [
        { tex: "-x", name: "neg" },
        { tex: "=" },
        { tex: "\\sim x + 1", name: "flip" },
      ],
      note: "Flip every bit, then add one.",
    },
    {
      parts: [
        { tex: "a - b", name: "sub" },
        { tex: "=" },
        { tex: "a + (-b)", name: "add" },
      ],
      note: "Subtraction is addition with a negation.",
    },
    {
      parts: [
        { tex: "-2^{7}", name: "min" },
        { tex: "\\;\\le\\;" },
        { tex: "x", name: "x" },
        { tex: "\\;\\le\\;" },
        { tex: "2^{7}-1", name: "max" },
      ],
      note: "The 8-bit signed range: −128 to 127.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Negation is inversion plus one.">
      <P>
        With <Num>a = {toSigned(x)}</Num> and <Num>b = {toSigned(y)}</Num>, the
        arithmetic below is the whole format.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Two's complement rules"
          describeStep={(index) => ["Negation", "Subtraction", "Range"][index] ?? "Step"}
          autoMs={1600}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
        <Readout>
          negate({x}) = {negate(x)} · subtract({x}, {y}) = {subtract(x, y).raw} · range {signedRange(8).min} … {signedRange(8).max}
        </Readout>
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const x = useTwos((s) => s.x);
  const set = useTwos((s) => s.set);
  return (
    <Beat id="reveal" n="05" name="The reveal" title="Addition wraps around a circle.">
      <P>
        On a byte, add one and walk clockwise. Past <Num>127</Num> the signed
        reading jumps to <Num>−128</Num>; past <Num>255</Num> it wraps to zero.
        The circle is the format.
      </P>
      <Panel className="flex flex-col gap-6">
        <NumberCircle raw={x} />
        <StatGrid className="sm:grid-cols-4">
          <Stat label="you are at" value={toSigned(x)} note="signed" />
          <Stat label="add 1" value={add(x, 1).signed} note="signed" />
          <Stat label="subtract 1" value={subtract(x, 1).signed} note="signed" />
          <Stat label="values" value={valueCount(8)} note="2⁸" accent />
        </StatGrid>
        <input
          type="range"
          className="kit-scrub"
          min={0}
          max={255}
          value={x}
          onChange={(event) => set("x", Number(event.target.value))}
          aria-label="Byte value on the circle"
        />
        <Readout>{unsignedRange(8).min} … {unsignedRange(8).max} unsigned · {signedRange(8).min} … {signedRange(8).max} signed</Readout>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  const overflowAdd = add(127, 1);
  const overflowSub = subtract(128, 1);
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Overflow is the format doing what it says.">
      <P>
        Signed overflow is not undefined behaviour in two&rsquo;s complement; it
        is defined wraparound. In C it is undefined to <em>rely</em> on it, which
        is a language rule, not a hardware one.
      </P>
      <Panel className="flex flex-col gap-6">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="127 + 1" value={overflowAdd.signed} note="signed overflow" accent />
          <Stat label="−128 − 1" value={overflowSub.signed} note="signed overflow" accent />
          <Stat label="255 + 1" value={add(255, 1).raw} note="unsigned wrap" />
        </StatGrid>
        <Readout>
          carry out {overflowAdd.carryOut ? "set" : "clear"} · signed overflow{" "}
          {overflowAdd.overflow ? "flagged" : "clear"} · the bit pattern is still well defined
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        In C, signed overflow is undefined behaviour: the optimizer may assume it
        cannot happen. Use unsigned arithmetic for wraparound hashes and
        counters, or checked arithmetic when the value matters. In JavaScript,
        numbers are doubles — bitwise operators coerce to 32-bit signed integers,
        so <Num>(2**31 | 0)</Num> is <Num>−2147483648</Num>.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const x = useTwos((s) => s.x);
  const y = useTwos((s) => s.y);
  const op = useTwos((s) => s.op);
  const set = useTwos((s) => s.set);
  const reset = useTwos((s) => s.reset);
  const result = op === "add" ? add(x, y) : subtract(x, y);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Set any two bytes. Watch the signed and unsigned readings disagree
        without either being wrong.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Operation"
            value={op}
            options={[
              { value: "add", label: "Add" },
              { value: "sub", label: "Subtract" },
            ]}
            onChange={(next) => set("op", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mono-label mb-2">a = {x} / {toSigned(x)}</p>
            <BitGrid value={x} onChange={(next) => set("x", next)} label="Sandbox first byte" accent="var(--a1)" />
          </div>
          <div>
            <p className="mono-label mb-2">b = {y} / {toSigned(y)}</p>
            <BitGrid value={y} onChange={(next) => set("y", next)} label="Sandbox second byte" accent="var(--a2)" />
          </div>
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="raw" value={result.raw} />
          <Stat label="unsigned" value={toUnsigned(result.raw, 8)} />
          <Stat label="signed" value={result.signed} accent />
          <Stat label="overflow" value={result.overflow ? "yes" : "no"} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

export function TwosExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => twosStoreFromScene(scene));
  return (
    <TwosStoreProvider store={store}>
      <TwosUrlSync />
      <ExhibitShell slug="twos-complement">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="twos-complement" />
      </ExhibitShell>
    </TwosStoreProvider>
  );
}
