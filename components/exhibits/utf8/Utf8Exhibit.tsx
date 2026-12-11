"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  boundaries,
  byteClass,
  codePointLabel,
  decodeUtf8,
  encodeUtf8,
  formatBytes,
  inspect,
  resyncFrom,
  truncateToBoundary,
} from "@/lib/math/utf8";
import { joinClasses } from "@/lib/utils";
import { Utf8StoreProvider, Utf8UrlSync, utf8StoreFromScene, useUtf8 } from "./store";

function ByteCells({
  bytes,
  highlight,
}: {
  bytes: readonly number[];
  highlight?: ReadonlySet<number>;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {bytes.map((byte, index) => {
        const info = byteClass(byte);
        const kind =
          info.kind === "continuation"
            ? { color: "var(--a2)", label: "10" }
            : info.kind === "lead"
              ? { color: "var(--a1)", label: `${info.length}` }
              : info.kind === "ascii"
                ? { color: "var(--muted)", label: "0" }
                : { color: "var(--rgb-r)", label: "!" };
        return (
          <span
            key={index}
            data-active={highlight?.has(index)}
            className={joinClasses(
              "relative flex h-11 min-w-11 items-center justify-center rounded-md border px-2 font-mono text-[13px]",
              highlight?.has(index)
                ? "border-[var(--a1)] text-ink"
                : "border-line text-muted",
            )}
            style={
              highlight?.has(index)
                ? { background: `color-mix(in oklab, ${kind.color} 18%, transparent)` }
                : undefined
            }
            title={`byte ${index}: ${kind.label}`}
          >
            {byte.toString(16).toUpperCase().padStart(2, "0")}
            <span
              className="absolute -top-1.5 right-1 rounded bg-bg px-1 font-mono text-[8px]"
              style={{ color: kind.color }}
            >
              {kind.label}
            </span>
          </span>
        );
      })}
    </div>
  );
}

function CharCards({ text }: { text: string }) {
  const characters = inspect(text);
  return (
    <div className="flex flex-wrap gap-3">
      {characters.map((character, index) => (
        <div
          key={`${character.codePoint}-${index}`}
          className="flex min-w-[8.5rem] flex-col gap-2 rounded-xl border border-line bg-bg p-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xl text-ink">{character.char}</span>
            <span className="font-mono text-[10px] text-faint">
              {codePointLabel(character.codePoint)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {character.bytes.map((byte, byteIndex) => (
              <span
                key={byteIndex}
                className="rounded border border-line px-1 py-0.5 font-mono text-[10px]"
                style={{
                  color:
                    byteClass(byte).kind === "continuation"
                      ? "var(--a2)"
                      : "var(--a1)",
                }}
              >
                {byte.toString(16).toUpperCase().padStart(2, "0")}
              </span>
            ))}
          </div>
          <span className="font-mono text-[10px] text-faint">
            {character.bytes.length} byte{character.bytes.length === 1 ? "" : "s"}
          </span>
        </div>
      ))}
    </div>
  );
}

function ColdOpen() {
  const text = "😀";
  const bytes = encodeUtf8(text);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="One character, four bytes.">
      <P>
        This is one emoji. Your keyboard sent four bytes for it, and your
        terminal knows exactly where those four bytes end.
      </P>
      <Panel className="flex flex-col items-center gap-6 px-6 py-12 text-center">
        <span className="text-6xl" aria-hidden="true">
          {text}
        </span>
        <ByteCells bytes={bytes} highlight={new Set([0, 1, 2, 3])} />
        <p className="font-mono text-[11px] text-faint">
          {formatBytes(bytes)} · {codePointLabel(0x1f600)}
        </p>
        <p className="max-w-[44ch] text-sm leading-6 text-muted">
          The first byte says &ldquo;three more follow&rdquo;. Every following
          byte starts with <Num>10</Num>. That prefix is the map.
        </p>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const text = useUtf8((s) => s.text);
  const set = useUtf8((s) => s.set);
  const bytes = encodeUtf8(text);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="The first byte announces its length.">
      <P>
        UTF-8 is variable width: 1 byte for ASCII, 2 for Latin accents, 3 for
        most symbols, 4 for emoji and the higher planes. The leading bits are
        the length field.
      </P>
      <Panel className="flex flex-col gap-6">
        <label className="flex flex-col gap-1.5">
          <span className="mono-label">type something</span>
          <input
            className="kit-hex-input w-full max-w-md text-lg"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Text to inspect"
            spellCheck={false}
          />
        </label>
        <CharCards text={text} />
        <Readout>
          {Array.from(text).length} character(s) · {bytes.length} byte(s) ·{" "}
          {formatBytes(bytes)}
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const text = useUtf8((s) => s.text);
  const cut = useUtf8((s) => s.cut);
  const set = useUtf8((s) => s.set);
  const bytes = encodeUtf8(text);
  const safe = truncateToBoundary(bytes, cut);
  const naive = bytes.slice(0, cut);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Cut the stream anywhere and look at the edges.">
      <P>
        A safe cut drops a partial character at the end. A naive cut keeps the
        bytes and lets the decoder replace what it cannot finish.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Cut after N bytes"
          value={cut}
          min={0}
          max={Math.max(1, bytes.length)}
          onChange={(next) => set("cut", next)}
          format={(value) => `${value} B`}
          accent="var(--a1)"
        />
        <ByteCells bytes={bytes} highlight={new Set(Array.from({ length: Math.min(cut, bytes.length) }, (_, i) => i))} />
        <StatGrid className="sm:grid-cols-2">
          <Stat label="safe cut" value={`${formatBytes(safe)} → "${decodeUtf8(safe)}"`} note="ends on a boundary" />
          <Stat label="naive cut" value={`${formatBytes(naive)} → "${decodeUtf8(naive)}"`} note="replacement at the edge" accent />
        </StatGrid>
      </Panel>
      <Note variant="warning" title="Bytes are not characters">
        <Num>String.prototype.slice</Num> indexes UTF-16 code units, not bytes.
        Slicing <Num>&ldquo;😀&rdquo;</Num> at one unit leaves a lone surrogate,
        not a shorter character.
      </Note>
    </Beat>
  );
}

function MathBeat() {
  const step = useUtf8((s) => s.step);
  const set = useUtf8((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "\\text{A}", name: "char" },
        { tex: "\\to" },
        { tex: "01000001_2", name: "bits" },
        { tex: "\\;=\\;65" },
      ],
      note: "ASCII is one byte, high bit zero.",
    },
    {
      parts: [
        { tex: "\\text{é}", name: "char" },
        { tex: "\\to" },
        { tex: "11000011\\;10101001_2", name: "bits" },
      ],
      note: "Two bytes: 110 announces one continuation, 10 follows.",
    },
    {
      parts: [
        { tex: "\\text{emoji}", name: "char" },
        { tex: "\\to" },
        { tex: "11110000\\;10011111\\;10011000\\;10000000_2", name: "bits" },
      ],
      note: "Four bytes: 11110 announces three continuations.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="The length is in the prefix.">
      <P>
        The 1–4 byte templates are fixed. Count the leading ones in the first
        byte and you know how many bytes belong to the character.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Encoding widths"
          describeStep={(index) => ["One byte", "Two bytes", "Four bytes"][index] ?? "Step"}
          autoMs={1600}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const text = useUtf8((s) => s.text);
  const start = useUtf8((s) => s.start);
  const set = useUtf8((s) => s.set);
  const bytes = encodeUtf8(text);
  const clampedStart = Math.min(start, Math.max(0, bytes.length - 1));
  const resume = resyncFrom(bytes, clampedStart);
  const safeStart = boundaries(bytes).includes(clampedStart);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Any byte tells you where the next character starts.">
      <P>
        Drop the decoder into the middle of a stream. It skips bytes that start
        with <Num>10</Num> and stops at the first one that does not. That is
        self-synchronisation, and it is why a dropped byte does not corrupt
        everything after it.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Drop the cursor at byte"
          value={clampedStart}
          min={0}
          max={Math.max(0, bytes.length - 1)}
          onChange={(next) => set("start", next)}
          accent="var(--a2)"
        />
        <ByteCells bytes={bytes} highlight={new Set([clampedStart, resume])} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="cursor" value={clampedStart} note={safeStart ? "on a character start" : "inside a character"} />
          <Stat label="resync" value={resume} note="next safe start" />
          <Stat label="back in text" value={decodeUtf8(bytes.slice(resume))} note="what the rest says" accent />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  const text = useUtf8((s) => s.text);
  const cut = useUtf8((s) => s.cut);
  const set = useUtf8((s) => s.set);
  const characters = Array.from(text);
  const first = characters[0] ?? "";
  const sliced = first.slice(0, 1);
  const lone = [...sliced].map((c) => c.codePointAt(0) ?? 0);

  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="The wrong slice is silent.">
      <P>
        Slice a string by code unit and you can produce a value that is not a
        character at all. Slice bytes and you can produce a partial sequence.
        Both fail quietly.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Byte cut"
          value={cut}
          min={0}
          max={Math.max(1, encodeUtf8(text).length)}
          onChange={(next) => set("cut", next)}
          accent="var(--rgb-r)"
        />
        <StatGrid className="sm:grid-cols-2">
          <Stat label="first character" value={first} note={codePointLabel(first.codePointAt(0) ?? 0)} />
          <Stat
            label="slice(0, 1)"
            value={sliced ? JSON.stringify(sliced) : "—"}
            note={lone.map((cp) => `U+${cp.toString(16).toUpperCase()}`).join(" ")}
            accent
          />
          <Stat
            label="naive byte cut"
            value={decodeUtf8(encodeUtf8(text).slice(0, cut))}
            note="may contain U+FFFD"
          />
          <Stat
            label="safe byte cut"
            value={decodeUtf8(truncateToBoundary(encodeUtf8(text), cut))}
            note="drops the partial character"
          />
        </StatGrid>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not truncate user text by bytes to fit a column or a database field.
        Truncate on grapheme or character boundaries, then say so. The
        replacement character is a visible bug, but a dropped byte in the
        middle of a name is a silent one.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const text = useUtf8((s) => s.text);
  const cut = useUtf8((s) => s.cut);
  const set = useUtf8((s) => s.set);
  const reset = useUtf8((s) => s.reset);
  const characters = inspect(text);
  const bytes = encodeUtf8(text);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Type anything. Then cut it in different places and watch the bytes and
        the decoded text disagree.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="kit-hex-input min-w-[14rem] flex-1"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Sandbox text"
            spellCheck={false}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <Slider
          label="Cut"
          value={cut}
          min={0}
          max={Math.max(1, bytes.length)}
          onChange={(next) => set("cut", next)}
          accent="var(--a1)"
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px]">
            <caption className="sr-only">Characters, code points and bytes</caption>
            <thead className="text-faint">
              <tr>
                <th className="border-b border-line py-2 pr-4 font-medium">char</th>
                <th className="border-b border-line py-2 pr-4 font-medium">code point</th>
                <th className="border-b border-line py-2 pr-4 font-medium">bytes</th>
                <th className="border-b border-line py-2 font-medium">width</th>
              </tr>
            </thead>
            <tbody>
              {characters.map((character, index) => (
                <tr key={`${character.codePoint}-${index}`} className="text-muted">
                  <td className="border-b border-line/60 py-2 pr-4 text-lg text-ink">{character.char}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{codePointLabel(character.codePoint)}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{character.hex}</td>
                  <td className="border-b border-line/60 py-2">{character.bytes.length} B</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Beat>
  );
}

export function Utf8Exhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => utf8StoreFromScene(scene));
  return (
    <Utf8StoreProvider store={store}>
      <Utf8UrlSync />
      <ExhibitShell slug="utf8">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="utf8" />
      </ExhibitShell>
    </Utf8StoreProvider>
  );
}
