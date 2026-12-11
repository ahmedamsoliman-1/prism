"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  codePreview,
  decode,
  dictionaryEntries,
  encode,
  stats,
} from "@/lib/math/lzw";
import { entropyOf, symbolCounts } from "@/lib/math/entropy";
import {
  CompressionStoreProvider,
  CompressionUrlSync,
  compressionStoreFromScene,
  useCompression,
} from "./store";

function RatioBars({ text }: { text: string }) {
  const result = stats(text);
  const max = Math.max(1, result.bitsAt8, result.bitsAt12);
  return (
    <div className="flex flex-col gap-3">
      {[
        { label: "raw UTF-8", bits: result.bitsAt8, color: "var(--a2)" },
        { label: "LZW, 12-bit codes", bits: result.bitsAt12, color: "var(--a1)" },
      ].map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <span className="mono-label w-28">{row.label}</span>
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-panel-strong">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(row.bits / max) * 100}%`,
                background: row.color,
              }}
            />
          </div>
          <span className="w-14 text-right font-mono text-[10px] text-faint">
            {row.bits} b
          </span>
        </div>
      ))}
    </div>
  );
}

function DictionaryTable({ text }: { text: string }) {
  const entries = dictionaryEntries(text, 10);
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left font-mono text-[12px]">
        <caption className="sr-only">The first dictionary entries LZW adds</caption>
        <thead className="text-faint">
          <tr>
            <th scope="col" className="border-b border-line py-2 pr-4 font-medium">code</th>
            <th scope="col" className="border-b border-line py-2 font-medium">sequence</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.code} className="text-muted">
              <td className="border-b border-line/60 py-2 pr-4 text-[var(--a1)]">{entry.code}</td>
              <td className="border-b border-line/60 py-2 text-ink">{entry.entry}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ColdOpen() {
  const text = useCompression((s) => s.text);
  const result = stats(text);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="The second copy is cheaper.">
      <P>
        The same phrase repeats inside this text. LZW sees the repeat, gives it
        a code, and the second copy costs one symbol instead of many.
      </P>
      <Panel className="flex flex-col gap-6">
        <p className="break-all font-mono text-sm leading-7 text-muted">
          {text}
        </p>
        <RatioBars text={text} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="characters" value={result.characters} />
          <Stat label="codes" value={result.codes} accent />
          <Stat label="ratio" value={`${(result.ratio * 100).toFixed(0)}%`} note="of raw bits" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const text = useCompression((s) => s.text);
  const set = useCompression((s) => s.set);
  const encoding = encode(text);
  const result = stats(text);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="A dictionary that grows while you read.">
      <P>
        The alphabet starts small. Every time a new pair appears, LZW adds it
        to the dictionary. A code can stand for a longer and longer sequence.
      </P>
      <Panel className="flex flex-col gap-6">
        <label className="flex flex-col gap-1.5">
          <span className="mono-label">text</span>
          <input
            className="kit-hex-input w-full"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Text to compress"
            spellCheck={false}
          />
        </label>
        <DictionaryTable text={text} />
        <Readout>
          alphabet {encoding.alphabet.length} · codes {result.codes} · dictionary{" "}
          {result.dictionarySize} · first codes: {codePreview(encoding.codes)}
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const text = useCompression((s) => s.text);
  const step = useCompression((s) => s.step);
  const set = useCompression((s) => s.set);
  const encoding = encode(text);
  const result = stats(text);

  const steps = [
    {
      label: "Read",
      value: (
        <span className="break-all">
          {encoding.alphabet.length} distinct characters start the dictionary.
        </span>
      ),
    },
    {
      label: "Code",
      value: (
        <span className="break-all">
          {codePreview(encoding.codes, 24)} … ({encoding.codes.length} codes)
        </span>
      ),
    },
    {
      label: "Decode",
      value: (
        <span className="break-all">
          {decode(encoding).slice(0, 60)}
          {decode(encoding).length > 60 ? "…" : ""}
        </span>
      ),
    },
  ];

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Emit a code, extend the dictionary.">
      <P>
        The encoder never sends the dictionary. The decoder rebuilds it from
        the codes as it goes, which is why LZW needs only the code stream and
        the initial alphabet.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="LZW pipeline"
          describeStep={(index) => steps[index]?.label ?? "Step"}
          autoMs={1600}
        />
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {steps.map((item, index) => (
            <div key={item.label} className={index === step ? "bg-bg p-4 ring-1 ring-inset ring-[var(--a1)]" : "bg-bg p-4"}>
              <p className="mono-label">{item.label}</p>
              <div className="mt-1.5 font-mono text-[11px] leading-5 text-ink">
                {item.value}
              </div>
            </div>
          ))}
        </div>
        <RatioBars text={text} />
        <Readout>
          {result.codes} codes · {result.bitsAt12} bits vs {result.bitsAt8} raw bits
        </Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useCompression((s) => s.step);
  const set = useCompression((s) => s.set);
  const text = useCompression((s) => s.text);
  const result = stats(text);
  const entropy = entropyOf(symbolCounts(text));

  const steps = [
    {
      parts: [
        { tex: "\\text{codes}", name: "c" },
        { tex: "=" },
        { tex: "\\text{encode}(s_1 s_2 \\cdots s_n)", name: "enc" },
      ],
      note: "The code stream is the compressed representation.",
    },
    {
      parts: [
        { tex: "\\text{bits}", name: "b" },
        { tex: "=" },
        { tex: "12 \\cdot |\\text{codes}|", name: "width" },
      ],
      note: "Classic LZW uses 12-bit codes.",
    },
    {
      parts: [
        { tex: "\\text{ratio}", name: "r" },
        { tex: "=" },
        { tex: "\\frac{12 \\cdot |\\text{codes}|}{8 \\cdot |\\text{bytes}|}", name: "ratio" },
        { tex: `\\approx ${result.ratio.toFixed(2)}` },
      ],
      note: `Alphabet entropy is ${entropy.toFixed(2)} bits per symbol.`,
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Codes, widths, ratio.">
      <P>
        LZW is not optimal entropy coding; it is a dictionary coder. Its win
        comes from repeated sequences, not from the frequency of single
        characters.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="LZW arithmetic"
          describeStep={(index) => ["Codes", "Bits", "Ratio"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const text = useCompression((s) => s.text);
  const set = useCompression((s) => s.set);
  const result = stats(text);
  const repeated = stats("TOBEORNOT".repeat(8));
  const randomish = stats("q7Fz2Lm9Wp4Rx8Kc");

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Repetition is the resource.">
      <P>
        A repeated phrase compresses because the dictionary has seen it. A
        short, unique string does not — and may grow under 12-bit codes.
      </P>
      <Panel className="flex flex-col gap-6">
        <RatioBars text={text} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip hover:text-ink" onClick={() => set("text", "TOBEORNOT".repeat(8))}>
            repeated text
          </button>
          <button type="button" className="chip hover:text-ink" onClick={() => set("text", "q7Fz2Lm9Wp4Rx8Kc")}>
            random-ish text
          </button>
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="your text" value={`${(result.ratio * 100).toFixed(0)}%`} accent />
          <Stat label="repeated" value={`${(repeated.ratio * 100).toFixed(0)}%`} />
          <Stat label="random-ish" value={`${(randomish.ratio * 100).toFixed(0)}%`} />
        </StatGrid>
        <Readout>
          A compressor is a bet on predictability. LZW only wins when the
          dictionary can reuse something.
        </Readout>
      </Panel>
      <Note>
        GIF uses LZW; TIFF and PDF can too. Modern formats combine dictionary
        coding with entropy coding (Huffman or arithmetic) and context models.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Incompressible data can grow.">
      <P>
        A fixed 12-bit code costs more than an 8-bit byte. On short, unique
        data, LZW can expand. A dictionary that grows without bound is also a
        memory problem; real implementations reset it.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="repeated" value="smaller" note="the win" />
          <Stat label="random" value="may grow" note="12 > 8" accent />
          <Stat label="dictionary" value="must reset" note="bounded memory" />
        </StatGrid>
        <Readout>
          LZW is a general-purpose dictionary coder, not a guarantee. Compress
          the data you have, measure it, and fall back to storing it raw when
          the ratio is worse.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not assume every input compresses. Check the ratio, cap the
        dictionary, and use a modern codec (zstd, Brotli, gzip) for real
        workloads. LZW is the idea to understand; production codecs add checks,
        entropy coding and better models.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const text = useCompression((s) => s.text);
  const set = useCompression((s) => s.set);
  const reset = useCompression((s) => s.reset);
  const result = stats(text);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Type anything and watch the ratio. Repeats are the only thing LZW can
        exploit.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="kit-hex-input min-w-[14rem] flex-1"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Sandbox text to compress"
            spellCheck={false}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <RatioBars text={text} />
        <DictionaryTable text={text} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="characters" value={result.characters} />
          <Stat label="codes" value={result.codes} accent />
          <Stat label="ratio" value={`${(result.ratio * 100).toFixed(0)}%`} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

export function CompressionExhibit({
  scene,
}: {
  scene: Record<string, string | string[] | undefined>;
}) {
  const [store] = useState(() => compressionStoreFromScene(scene));
  return (
    <CompressionStoreProvider store={store}>
      <CompressionUrlSync />
      <ExhibitShell slug="compression">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="compression" />
      </ExhibitShell>
    </CompressionStoreProvider>
  );
}
