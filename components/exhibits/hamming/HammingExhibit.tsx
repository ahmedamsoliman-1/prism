"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { BitGrid } from "@/components/kit/BitGrid";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  bitsToWord,
  dataPositions,
  decode,
  encode,
  flipPosition,
  flipPositions,
  formatBits,
  parityPositions,
  positionLabel,
  wordToBits,
} from "@/lib/math/hamming";
import { joinClasses } from "@/lib/utils";
import { HammingStoreProvider, HammingUrlSync, hammingStoreFromScene, useHamming } from "./store";

const DATA_BITS = 16;

function codeFor(word: number, mode: string, flip: number, second: number) {
  const clean = encode(wordToBits(word, DATA_BITS), DATA_BITS);
  if (mode === "clean" || flip === 0) return clean;
  if (mode === "single") return flipPosition(clean, flip);
  if (second === 0 || second === flip) return flipPosition(clean, flip);
  return flipPositions(clean, flip, second);
}

function CodeCells({
  code,
  onPick,
  active,
}: {
  code: readonly number[];
  onPick?: (position: number) => void;
  active?: number;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {code.map((bit, index) => {
        const position = index + 1;
        const parity = parityPositions(DATA_BITS).includes(position);
        const overall = position === code.length;
        return (
          <button
            key={position}
            type="button"
            onClick={() => onPick?.(position)}
            aria-pressed={active === position}
            aria-label={`${bit}${overall ? "o" : parity ? "p" : "d"} ${positionLabel(position, DATA_BITS)} position ${position}`}
            className={joinClasses(
              "relative flex h-11 min-w-11 items-center justify-center rounded-md border font-mono text-[13px] transition-colors",
              active === position
                ? "border-[var(--a1)] bg-[color-mix(in_oklab,var(--a1)_18%,transparent)] text-ink"
                : parity || overall
                  ? "border-[var(--a2)]/50 bg-[color-mix(in_oklab,var(--a2)_8%,transparent)] text-[var(--a2)]"
                  : "border-line text-muted",
            )}
          >
            {bit}
            <span aria-hidden="true" className="absolute -top-1.5 right-1 rounded bg-bg px-1 font-mono text-[8px] text-faint">
              {overall ? "o" : parity ? "p" : "d"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ColdOpen() {
  const [repaired, setRepaired] = useState(false);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="One bit flipped. The word survives.">
      <P>
        A message is sixteen bits. One of them arrives wrong. The receiver does
        not just notice — it points at the bad bit and flips it back.
      </P>
      <Panel className="flex flex-col items-center gap-6 px-6 py-10 text-center">
        <p className="font-mono text-2xl tracking-[0.3em] text-ink">
          1011 0011 1000 1111
        </p>
        <p className="font-mono text-[11px] text-faint">
          with check bits: 22 bits, five parity plus one overall
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setRepaired(true)}>
          {repaired ? "bit 7 repaired" : "flip one bit and repair it"}
        </button>
        <p aria-live="polite" className="min-h-5 font-mono text-[11px] text-faint">
          {repaired
            ? "syndrome 7 → flip position 7 → the original word is back"
            : "the check bits encode the address, not just the alarm"}
        </p>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const word = useHamming((s) => s.word);
  const set = useHamming((s) => s.set);
  const code = encode(wordToBits(word, DATA_BITS), DATA_BITS);
  const high = word >> 8;
  const low = word & 0xff;

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Check bits are a binary address.">
      <P>
        Five parity bits sit at positions 1, 2, 4, 8 and 16. Each covers the
        positions whose binary address has that bit set. Together they spell
        the address of a flipped bit.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mono-label mb-2">high byte</p>
            <BitGrid value={high} onChange={(next) => set("word", (next << 8) | low)} label="High byte" accent="var(--a1)" />
          </div>
          <div>
            <p className="mono-label mb-2">low byte</p>
            <BitGrid value={low} onChange={(next) => set("word", (high << 8) | next)} label="Low byte" accent="var(--a2)" />
          </div>
        </div>
        <CodeCells code={code} />
        <Readout>
          word 0x{word.toString(16).toUpperCase().padStart(4, "0")} · 16 data positions, 5 parity positions, 1 overall
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const word = useHamming((s) => s.word);
  const mode = useHamming((s) => s.mode);
  const flip = useHamming((s) => s.flip);
  const second = useHamming((s) => s.second);
  const set = useHamming((s) => s.set);
  const code = codeFor(word, mode, flip, second);
  const result = decode(code, DATA_BITS);
  const correctedWord = bitsToWord(result.data);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="The syndrome names the position.">
      <P>
        Flip a bit, then read the syndrome. If it is non-zero and the overall
        parity is odd, that number is the address of the error.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="Error mode"
            value={mode}
            options={[
              { value: "clean", label: "Clean" },
              { value: "single", label: "One flip" },
              { value: "double", label: "Two flips" },
            ]}
            onChange={(next) => set("mode", next)}
          />
          <span className="font-mono text-[11px] text-faint">
            0x{word.toString(16).toUpperCase().padStart(4, "0")}
          </span>
        </div>
        <CodeCells code={code} onPick={(position) => set("flip", position)} active={flip} />
        {mode !== "clean" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="First flip" value={flip} min={1} max={22} onChange={(next) => set("flip", next)} accent="var(--a1)" />
            {mode === "double" ? (
              <Slider label="Second flip" value={second} min={1} max={22} onChange={(next) => set("second", next)} accent="var(--a2)" />
            ) : null}
          </div>
        ) : null}
        <StatGrid className="sm:grid-cols-4">
          <Stat label="syndrome" value={result.syndrome} note="the raw address" accent={result.syndrome !== 0} />
          <Stat label="parity" value={result.parityOk ? "ok" : "odd"} note="overall check" />
          <Stat label="corrected at" value={result.errorPosition ?? "—"} note="1-based position" />
          <Stat label="word" value={`0x${correctedWord.toString(16).toUpperCase().padStart(4, "0")}`} note={result.uncorrectable ? "uncorrectable" : "recovered"} />
        </StatGrid>
        <Readout>
          {result.uncorrectable
            ? "two errors: the syndrome is non-zero but the overall parity is even — do not trust the data"
            : result.errorPosition
              ? `single error at ${result.errorPosition}; flipping it restores the word`
              : "no error detected"}
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useHamming((s) => s.step);
  const set = useHamming((s) => s.set);
  const word = useHamming((s) => s.word);
  const result = decode(encode(wordToBits(word, DATA_BITS), DATA_BITS), DATA_BITS);

  const steps = [
    {
      parts: [
        { tex: "p_i", name: "p" },
        { tex: "\\;\\text{covers}\\;" },
        { tex: "\\{j : j \\,\\&\\, i \\neq 0\\}", name: "cover" },
      ],
      note: "Each parity bit covers the positions whose address has its bit.",
    },
    {
      parts: [
        { tex: "s", name: "s" },
        { tex: "=" },
        { tex: "\\bigoplus_{j: c_j = 1} j", name: "xor" },
      ],
      note: "The syndrome is the XOR of the positions with a 1.",
    },
    {
      parts: [
        { tex: "s \\neq 0 \\;\\wedge\\; \\text{odd}", name: "single" },
        { tex: "\\Rightarrow" },
        { tex: "\\text{flip } s", name: "fix" },
        { tex: "\\quad" },
        { tex: "s \\neq 0 \\;\\wedge\\; \\text{even} \\Rightarrow \\text{two errors}" },
      ],
      note: "SECDED: one extra bit separates one error from two.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="A syndrome is an address, not a checksum.">
      <P>
        Hamming codes are not about detecting an error; they are about encoding
        its location. The extra overall parity bit turns correction into
        correction-or-refusal.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Hamming rules"
          describeStep={(index) => ["Coverage", "Syndrome", "SECDED"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
        <Readout>
          clean syndrome: {result.syndrome} · data positions: {dataPositions(DATA_BITS).slice(0, 6).join(", ")}…
        </Readout>
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const word = useHamming((s) => s.word);
  const flip = useHamming((s) => s.flip);
  const mode = useHamming((s) => s.mode);
  const set = useHamming((s) => s.set);
  const code = codeFor(word, mode === "clean" ? "single" : mode, flip || 3, 0);
  const result = decode(code, DATA_BITS);
  const original = encode(wordToBits(word, DATA_BITS), DATA_BITS);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Flip any one bit; get the word back.">
      <P>
        Click a cell to move the error. Every single position is correctable;
        the syndrome points at it every time.
      </P>
      <Panel className="flex flex-col gap-6">
        <CodeCells code={code} onPick={(position) => { set("mode", "single"); set("flip", position); }} active={flip || 3} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="error position" value={flip || 3} note="where you clicked" />
          <Stat label="syndrome" value={result.syndrome} note="where it thinks" accent />
          <Stat label="recovered word" value={`0x${bitsToWord(result.data).toString(16).toUpperCase().padStart(4, "0")}`} note="after the flip" />
        </StatGrid>
        <Readout>
          corrected code matches the original: {formatBits(result.corrected) === formatBits(original) ? "yes" : result.uncorrectable ? "no — two errors" : "no"}
        </Readout>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Two errors break the address.">
      <P>
        A Hamming code corrects one error and detects two. A burst of noise can
        flip several neighbouring bits; without interleaving, the codeword
        cannot recover.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="single error" value="corrected" note="syndrome = position" />
          <Stat label="double error" value="detected" note="even parity, non-zero syndrome" accent />
          <Stat label="burst" value="needs interleaving" note="spread the bits" />
        </StatGrid>
        <Readout>
          Real ECC memory, QR codes and deep-space links use stronger codes
          (Reed–Solomon, LDPC, turbo codes) or interleave Hamming codewords so a
          burst hits different words.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not hand-roll error correction for storage or radio. Use the
        hardware or library codec for the channel. Hamming is the idea to
        understand, not the implementation to ship.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const word = useHamming((s) => s.word);
  const flip = useHamming((s) => s.flip);
  const second = useHamming((s) => s.second);
  const mode = useHamming((s) => s.mode);
  const set = useHamming((s) => s.set);
  const reset = useHamming((s) => s.reset);
  const code = codeFor(word, mode, flip, second);
  const result = decode(code, DATA_BITS);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Set any 16-bit word, then break it. The receiver will either repair it,
        refuse it, or (with two errors) be honest that it cannot know.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">
            <span className="mono-label">word</span>
            <input
              type="number"
              min={0}
              max={65535}
              value={word}
              onChange={(event) => set("word", Number(event.target.value))}
              className="kit-hex-input w-28"
              aria-label="16-bit word"
            />
          </label>
          <Segmented
            label="Error mode"
            value={mode}
            options={[
              { value: "clean", label: "Clean" },
              { value: "single", label: "One" },
              { value: "double", label: "Two" },
            ]}
            onChange={(next) => set("mode", next)}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="First flip" value={flip} min={0} max={22} onChange={(next) => set("flip", next)} accent="var(--a1)" />
          <Slider label="Second flip" value={second} min={0} max={22} onChange={(next) => set("second", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-4">
          <Stat label="syndrome" value={result.syndrome} />
          <Stat label="position" value={result.errorPosition ?? "—"} />
          <Stat label="uncorrectable" value={result.uncorrectable ? "yes" : "no"} accent />
          <Stat label="decoded" value={`0x${bitsToWord(result.data).toString(16).toUpperCase().padStart(4, "0")}`} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

export function HammingExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => hammingStoreFromScene(scene));
  return (
    <HammingStoreProvider store={store}>
      <HammingUrlSync />
      <ExhibitShell slug="hamming">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="hamming" />
      </ExhibitShell>
    </HammingStoreProvider>
  );
}
