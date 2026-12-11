"use client";

import { useMemo, useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  avalanche,
  bytesToHex,
  digestPreview,
  encodeUtf8Safe,
  sha256,
} from "@/lib/math/hash";
import { joinClasses } from "@/lib/utils";
import { HashStoreProvider, HashUrlSync, hashStoreFromScene, useHash } from "./store";

function bitCells(digest: readonly number[], compare?: readonly number[]) {
  const cells: Array<{ on: boolean; changed: boolean }> = [];
  for (const byte of digest) {
    for (let bit = 7; bit >= 0; bit -= 1) {
      cells.push({ on: ((byte >> bit) & 1) === 1, changed: false });
    }
  }
  if (compare) {
    let index = 0;
    for (const byte of compare) {
      for (let bit = 7; bit >= 0; bit -= 1) {
        const cell = cells[index];
        if (cell) cell.changed = cell.on !== (((byte >> bit) & 1) === 1);
        index += 1;
      }
    }
  }
  return cells;
}

function DigestGrid({
  digest,
  compare,
  label,
}: {
  digest: readonly number[];
  compare?: readonly number[];
  label: string;
}) {
  const cells = bitCells(digest, compare);
  return (
    <div>
      <p className="mono-label mb-2">{label}</p>
      <div
        role="img"
        aria-label={`${label}: ${bytesToHex(digest)}`}
        className="grid grid-cols-32 gap-px overflow-hidden rounded-lg border border-line bg-line p-px"
        style={{ gridTemplateColumns: "repeat(32, minmax(0, 1fr))" }}
      >
        {cells.map((cell, index) => (
          <span
            key={index}
            className={joinClasses(
              "aspect-square",
              cell.changed
                ? "bg-[var(--a1)]"
                : cell.on
                  ? "bg-[color-mix(in_oklab,var(--a2)_48%,transparent)]"
                  : "bg-[rgba(255,255,255,0.035)]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function AvalancheScene({ distances }: { distances: readonly number[] }) {
  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const bins = new Array<number>(17).fill(0);
    for (const distance of distances) {
      const index = Math.min(16, Math.max(0, Math.round(distance / 16)));
      bins[index] = (bins[index] ?? 0) + 1;
    }
    const max = Math.max(1, ...bins);
    const left = 36;
    const right = width - 16;
    const top = 20;
    const bottom = height - 30;
    const barWidth = (right - left) / bins.length;

    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    bins.forEach((count, index) => {
      const barHeight = (count / max) * (bottom - top);
      const x = left + index * barWidth + 2;
      ctx.fillStyle =
        index === 8
          ? "rgba(244,114,182,0.95)"
          : "rgba(167,139,250,0.45)";
      ctx.fillRect(x, bottom - barHeight, barWidth - 4, barHeight);
    });

    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.textAlign = "center";
    for (const [index, label] of [
      [0, "0"],
      [4, "64"],
      [8, "128"],
      [12, "192"],
      [16, "256"],
    ] as const) {
      ctx.fillText(label, left + (index + 0.5) * barWidth, bottom + 14);
    }
    ctx.textAlign = "left";
    ctx.fillText("bits changed", left, height - 6);
    ctx.textAlign = "right";
    ctx.fillText(`${distances.length} flips`, right, 14);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 7}
      ariaLabel="A histogram of how many digest bits change when one input bit flips; the mass sits near 128 of 256."
      description="One flipped input bit changes about half of the 256 digest bits."
    />
  );
}

function ColdOpen() {
  const text = useHash((s) => s.text);
  const bit = useHash((s) => s.bit);
  const set = useHash((s) => s.set);
  const bytes = encodeUtf8Safe(text);
  const result = avalanche(bytes, bit);
  const [revealed, setRevealed] = useState(false);

  return (
    <Beat id="cold-open" n="01" name="Cold open" title="A fingerprint, not a secret.">
      <P>
        Change one bit of the input. The digest does not change a little — it
        changes everywhere at once.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="kit-hex-input flex-1"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Hash input"
            spellCheck={false}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setRevealed(true)}
          >
            Flip one bit
          </button>
        </div>
        <DigestGrid digest={result.original} label={`sha256("${text}")`} />
        {revealed ? (
          <>
            <DigestGrid
              digest={result.changed}
              compare={result.original}
              label="after flipping one input bit"
            />
            <p aria-live="polite" className="font-mono text-sm text-ink">
              {result.distance} of 256 output bits changed (
              {Math.round(result.fraction * 100)}%)
            </p>
          </>
        ) : (
          <p className="font-mono text-[11px] text-faint">
            {result.distance} of 256 bits differ before you press the button ·{" "}
            {digestPreview(result.original, 8)}…
          </p>
        )}
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const text = useHash((s) => s.text);
  const bit = useHash((s) => s.bit);
  const set = useHash((s) => s.set);
  const bytes = encodeUtf8Safe(text);
  const flipped = avalanche(bytes, bit);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="One bit in, a storm out.">
      <P>
        A hash squeezes any input into 256 bits. There is no key and no reverse
        function; the only promise is that the same input always gives the same
        fingerprint.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-1 flex-col gap-1.5">
            <span className="mono-label">input</span>
            <input
              className="kit-hex-input w-full"
              value={text}
              onChange={(event) => set("text", event.target.value)}
              aria-label="Avalanche input"
              spellCheck={false}
            />
          </label>
          <span className="pb-2 font-mono text-[11px] text-faint">
            {bytes.length} bytes
          </span>
        </div>
        <Slider
          label="Flip input bit"
          value={bit % Math.max(1, bytes.length * 8)}
          min={0}
          max={Math.max(0, bytes.length * 8 - 1)}
          onChange={(next) => set("bit", next)}
          accent="var(--a1)"
        />
        <DigestGrid
          digest={flipped.original}
          compare={flipped.changed}
          label="original (pink = changed by the flip)"
        />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="bits changed" value={flipped.distance} note="of 256" accent />
          <Stat label="share" value={`${Math.round(flipped.fraction * 100)}%`} note="approximately half" />
          <Stat label="input bits" value={bytes.length * 8} note="the digest is always 256" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const text = useHash((s) => s.text);
  const bit = useHash((s) => s.bit);
  const step = useHash((s) => s.step);
  const set = useHash((s) => s.set);
  const bytes = encodeUtf8Safe(text);
  const digest = sha256(bytes);
  const result = avalanche(bytes, bit);
  const padded = Math.ceil((bytes.length + 9) / 64) * 64;

  const steps = [
    { label: "message", value: `${bytes.length} bytes` },
    { label: "pad", value: `${padded} bytes · 0x80 + zeros + length` },
    { label: "compress", value: "64 rounds · eight working words" },
    { label: "digest", value: bytesToHex(digest) },
  ];

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Pad, compress, repeat.">
      <P>
        SHA-256 pads the message to a multiple of 64 bytes, then runs the same
        compression function over every block. The output is eight 32-bit
        words.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="SHA-256 pipeline"
          describeStep={(index) => steps[index]?.label ?? "Step"}
          autoMs={1400}
        />
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => (
            <div
              key={item.label}
              className={joinClasses(
                "bg-bg p-4",
                index === step ? "ring-1 ring-inset ring-[var(--a1)]" : "",
              )}
            >
              <p className="mono-label">{item.label}</p>
              <p className="mt-1.5 break-all font-mono text-[11px] leading-5 text-ink">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        <Readout>
          digest {bytesToHex(digest)} · one flipped bit changes {result.distance} output bits
        </Readout>
      </Panel>
      <Note variant="warning" title="Toy view">
        The real compression function is 64 rounds of bitwise mixing with eight
        32-bit state words. The pipeline above is the shape, not a substitute
        for the standard.
      </Note>
    </Beat>
  );
}

function MathBeat() {
  const step = useHash((s) => s.step);
  const set = useHash((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "H", name: "h" },
        { tex: ":" },
        { tex: "\\{0,1\\}^{*}", name: "in" },
        { tex: "\\to" },
        { tex: "\\{0,1\\}^{256}", name: "out" },
      ],
      note: "Any input, one fixed-size output.",
    },
    {
      parts: [
        { tex: "P(\\text{bit } i \\text{ flips})", name: "p" },
        { tex: "\\approx" },
        { tex: "\\tfrac{1}{2}", name: "half" },
      ],
      note: "Avalanche: every output bit behaves like a fair coin.",
    },
    {
      parts: [
        { tex: "\\text{collision}", name: "c" },
        { tex: "\\approx" },
        { tex: "2^{128}", name: "bound" },
      ],
      note: "Birthday bound for a 256-bit digest.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Fixed width, half-change, collision bound.">
      <P>
        The security claim is not secrecy. It is that finding two inputs with
        the same digest — a collision — is astronomically expensive.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Hash properties"
          describeStep={(index) => ["Fixed width", "Avalanche", "Collision bound"][index] ?? "Step"}
          autoMs={1600}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const text = useHash((s) => s.text);
  const distances = useMemo(() => {
    const bytes = encodeUtf8Safe(text);
    const count = Math.max(1, Math.min(64, bytes.length * 8));
    return Array.from({ length: count }, (_, index) => avalanche(bytes, index).distance);
  }, [text]);
  const average = distances.reduce((sum, value) => sum + value, 0) / Math.max(1, distances.length);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Half the fingerprint, every time.">
      <P>
        Flip every input bit, one at a time, and count how many output bits
        move. The distribution is not random-looking for a small input by
        accident; it is the design target.
      </P>
      <Panel className="flex flex-col gap-6">
        <AvalancheScene distances={distances} />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="flips sampled" value={distances.length} />
          <Stat label="average changed" value={average.toFixed(1)} note="of 256 bits" accent />
          <Stat label="ideal" value="128" note="half the digest" />
        </StatGrid>
      </Panel>
      <Note>
        A good hash has no visible relationship between an input and its digest.
        That is why a digest can act as a fingerprint, and why changing a
        download by one byte changes the checksum completely.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="A hash is not a password safe.">
      <P>
        Hashing a password is not enough. A fast hash lets an attacker try
        billions of guesses per second, and the same password produces the same
        digest for everyone.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="SHA-256 speed" value="~10⁹/s" note="on a GPU, order of magnitude" />
          <Stat label="same password" value="same digest" note="no salt" accent />
          <Stat label="correct tool" value="Argon2id" note="slow + salted + memory-hard" />
        </StatGrid>
        <Readout>
          Unsalted SHA-256 is a fingerprint, not a password KDF. Use a
          password-hashing function with a per-user salt and a work factor.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        MD5 and SHA-1 are broken for collision resistance. SHA-256 is fine for
        integrity and signatures, but passwords need Argon2id, scrypt or
        bcrypt. A hash is public by design; it is not encryption.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const text = useHash((s) => s.text);
  const bit = useHash((s) => s.bit);
  const set = useHash((s) => s.set);
  const reset = useHash((s) => s.reset);
  const bytes = encodeUtf8Safe(text);
  const digest = sha256(bytes);
  const result = avalanche(bytes, bit);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Hash anything. Then flip any bit and compare the fingerprints. The
        digest is always 32 bytes.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="kit-hex-input min-w-[14rem] flex-1"
            value={text}
            onChange={(event) => set("text", event.target.value)}
            aria-label="Sandbox hash input"
            spellCheck={false}
          />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <Slider
          label="Flip bit"
          value={bit % Math.max(1, bytes.length * 8)}
          min={0}
          max={Math.max(0, bytes.length * 8 - 1)}
          onChange={(next) => set("bit", next)}
          accent="var(--a1)"
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="mono-label">digest</p>
            <p className="mt-1 break-all font-mono text-[11px] leading-5 text-muted">
              {bytesToHex(digest)}
            </p>
          </div>
          <div>
            <p className="mono-label">after one bit</p>
            <p className="mt-1 break-all font-mono text-[11px] leading-5 text-muted">
              {bytesToHex(result.changed)}
            </p>
          </div>
        </div>
        <Readout>
          {result.distance} / 256 bits differ · hamming distance between the two digests
        </Readout>
      </Panel>
    </Beat>
  );
}

export function HashExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => hashStoreFromScene(scene));
  return (
    <HashStoreProvider store={store}>
      <HashUrlSync />
      <ExhibitShell slug="hash">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="hash" />
      </ExhibitShell>
    </HashStoreProvider>
  );
}
