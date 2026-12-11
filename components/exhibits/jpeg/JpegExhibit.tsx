"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  BLOCK,
  compressBlock,
  dct2,
  nonZeroCount,
  psnr,
  quantize,
  sampleBlock,
} from "@/lib/math/dct";
import { JpegStoreProvider, JpegUrlSync, jpegStoreFromScene, useJpeg } from "./store";

const BLOCKS = [
  { id: 0, label: "Soft gradient" },
  { id: 1, label: "Checkerboard" },
  { id: 2, label: "Ramp" },
  { id: 3, label: "Hard edge" },
] as const;

function makeBlock(kind: number): number[][] {
  if (kind === 1) {
    return Array.from({ length: BLOCK }, (_, x) =>
      Array.from({ length: BLOCK }, (_, y) => ((x + y) % 2 === 0 ? 24 : 232)),
    );
  }
  if (kind === 2) {
    return Array.from({ length: BLOCK }, (_, x) =>
      Array.from({ length: BLOCK }, (_, y) => Math.round(16 + (x * 32 + y * 4))),
    );
  }
  if (kind === 3) {
    return Array.from({ length: BLOCK }, (_, x) =>
      Array.from({ length: BLOCK }, (_, y) =>
        x < 4 ? 40 + y * 4 : 210 - y * 3,
      ),
    );
  }
  return sampleBlock();
}

function PixelGrid({ block, label }: { block: readonly number[][]; label: string }) {
  return (
    <div>
      <p className="mono-label mb-2">{label}</p>
      <div
        role="img"
        aria-label={`${label}: an 8 by 8 grayscale block`}
        className="grid aspect-square w-full max-w-[15rem] gap-px overflow-hidden rounded-lg border border-line bg-line p-px"
        style={{ gridTemplateColumns: `repeat(${BLOCK}, minmax(0, 1fr))` }}
      >
        {block.flatMap((row, x) =>
          row.map((value, y) => (
            <span
              key={`${x}-${y}`}
              className="aspect-square"
              style={{
                background: `rgb(${Math.max(0, Math.min(255, Math.round(value)))}, ${Math.max(0, Math.min(255, Math.round(value)))}, ${Math.max(0, Math.min(255, Math.round(value)))})`,
              }}
            />
          )),
        )}
      </div>
    </div>
  );
}

function CoeffGrid({
  coefficients,
  label,
}: {
  coefficients: readonly number[][];
  label: string;
}) {
  const max = Math.max(
    1,
    ...coefficients.flatMap((row) => row.map((value) => Math.abs(value))),
  );
  return (
    <div>
      <p className="mono-label mb-2">{label}</p>
      <div
        role="img"
        aria-label={`${label}: 8 by 8 DCT coefficients`}
        className="grid aspect-square w-full max-w-[15rem] gap-px overflow-hidden rounded-lg border border-line bg-line p-px"
        style={{ gridTemplateColumns: `repeat(${BLOCK}, minmax(0, 1fr))` }}
      >
        {coefficients.flatMap((row, u) =>
          row.map((value, v) => {
            const share = Math.abs(value) / max;
            const color =
              value >= 0
                ? `rgba(251,146,60,${0.08 + share * 0.85})`
                : `rgba(96,165,250,${0.08 + share * 0.85})`;
            return (
              <span
                key={`${u}-${v}`}
                title={`F(${u},${v}) = ${Math.round(value)}`}
                className="flex aspect-square items-center justify-center overflow-hidden"
                style={{ background: color }}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}

function ColdOpen() {
  const quality = useJpeg((s) => s.quality);
  const set = useJpeg((s) => s.set);
  const block = makeBlock(3);
  const compressed = compressBlock(block, quality);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="A photo is a grid of numbers.">
      <P>
        This is one 8×8 block of an image. JPEG does not store the pixels — it
        stores the frequencies, then throws away the ones you will not miss.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-center gap-8">
          <PixelGrid block={block} label="original block" />
          <PixelGrid block={compressed} label={`after JPEG, quality ${quality}`} />
        </div>
        <Slider
          label="Quality"
          value={quality}
          min={1}
          max={100}
          onChange={(next) => set("quality", next)}
          format={(value) => `${value}`}
          accent="var(--a1)"
        />
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const quality = useJpeg((s) => s.quality);
  const blockId = useJpeg((s) => s.block);
  const show = useJpeg((s) => s.show);
  const set = useJpeg((s) => s.set);
  const block = makeBlock(blockId);
  const coefficients = dct2(block);
  const compressed = compressBlock(block, quality);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Two views of the same block.">
      <P>
        The left grid is what you see. The right grid is what JPEG keeps: a DC
        term for the average, then coefficients for horizontal, vertical and
        diagonal change.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label="View"
            value={show}
            options={[
              { value: "pixels", label: "Pixels" },
              { value: "freq", label: "Frequencies" },
            ]}
            onChange={(next) => set("show", next)}
          />
          <div className="flex flex-wrap gap-2">
            {BLOCKS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`chip transition-colors hover:border-line-strong hover:text-ink ${blockId === option.id ? "text-ink" : ""}`}
                onClick={() => set("block", option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-start justify-center gap-8">
          {show === "pixels" ? (
            <>
              <PixelGrid block={block} label="original" />
              <PixelGrid block={compressed} label="quantized round trip" />
            </>
          ) : (
            <>
              <CoeffGrid coefficients={coefficients} label="DCT coefficients" />
              <CoeffGrid coefficients={quantize(coefficients, quality)} label="after quantization" />
            </>
          )}
        </div>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const quality = useJpeg((s) => s.quality);
  const blockId = useJpeg((s) => s.block);
  const set = useJpeg((s) => s.set);
  const block = makeBlock(blockId);
  const coefficients = dct2(block);
  const compressed = compressBlock(block, quality);
  const quantized = quantize(coefficients, quality);
  const signal = psnr(block, compressed);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Quality is a quantization table.">
      <P>
        The DCT is lossless. The loss is one step: divide each coefficient by a
        table entry, round to an integer, and store the small numbers. High
        frequencies have big divisors because your eye barely notices them.
      </P>
      <Panel className="flex flex-col gap-6">
        <Slider
          label="Quality"
          value={quality}
          min={1}
          max={100}
          onChange={(next) => set("quality", next)}
          accent="var(--a1)"
        />
        <StatGrid className="sm:grid-cols-4">
          <Stat label="coefficients kept" value={nonZeroCount(quantized)} note="of 64" accent />
          <Stat label="PSNR" value={Number.isFinite(signal) ? `${signal.toFixed(1)} dB` : "∞"} note="higher is better" />
          <Stat label="quality" value={quality} note="1–100" />
          <Stat label="block" value={BLOCKS[blockId]?.label ?? "—"} note="your choice" />
        </StatGrid>
        <div className="flex flex-wrap items-start justify-center gap-8">
          <CoeffGrid coefficients={coefficients} label="before quantization" />
          <CoeffGrid coefficients={quantized} label="after quantization (the stored data)" />
        </div>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useJpeg((s) => s.step);
  const set = useJpeg((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "F(u,v)", name: "F" },
        { tex: "=" },
        { tex: "\\frac{1}{4}C(u)C(v)\\sum_{x,y} f(x,y)\\cos\\frac{(2x+1)u\\pi}{16}\\cos\\frac{(2y+1)v\\pi}{16}" },
      ],
      note: "The 8×8 DCT: pixels in, frequencies out.",
    },
    {
      parts: [
        { tex: "q(u,v)", name: "q" },
        { tex: "=" },
        { tex: "\\operatorname{round}\\left(\\frac{F(u,v)}{Q(u,v)}\\right)" },
      ],
      note: "Quantization is the only lossy step.",
    },
    {
      parts: [
        { tex: "f(x,y)", name: "f" },
        { tex: "\\approx" },
        { tex: "\\mathrm{IDCT}\\left(q(u,v)\\,Q(u,v)\\right)" },
      ],
      note: "Dequantize and invert; the block comes back, slightly wrong.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Transform, divide, round, invert.">
      <P>
        The transform is orthogonal, so it preserves energy. Quantization is
        where the information disappears — and where the quality dial lives.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="JPEG pipeline"
          describeStep={(index) => ["DCT", "Quantize", "Invert"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const quality = useJpeg((s) => s.quality);
  const set = useJpeg((s) => s.set);
  const block = makeBlock(3);
  const compressed = compressBlock(block, quality);
  const coefficients = dct2(block);
  const quantized = quantize(coefficients, quality);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Throw away the frequencies you cannot see.">
      <P>
        At low quality, most high-frequency coefficients become zero. The
        block survives as a few averages and slow gradients — which is exactly
        why it looks blocky.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-center gap-8">
          <PixelGrid block={block} label="original" />
          <PixelGrid block={compressed} label={`quality ${quality}`} />
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="nonzero coefficients" value={nonZeroCount(quantized)} note="of 64" accent />
          <Stat label="zeroed" value={64 - nonZeroCount(quantized)} note="thrown away" />
          <Stat label="PSNR" value={Number.isFinite(psnr(block, compressed)) ? `${psnr(block, compressed).toFixed(1)} dB` : "∞"} />
        </StatGrid>
        <Slider label="Quality" value={quality} min={1} max={100} onChange={(next) => set("quality", next)} accent="var(--a2)" />
      </Panel>
      <Note>
        This is lossy compression with a target. The encoder decides which
        frequencies matter; the decoder cannot invent them back. A JPEG is a
        promise about what your eye will tolerate, not a copy of the pixels.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="Blocky at the edges, ringing at the lines.">
      <P>
        Quantization is applied per 8×8 block, independently. At low quality the
        blocks no longer agree at their borders, so you see the grid. Sharp
        edges also ring, because the DCT needs high frequencies to make them.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="blocking" value="8×8 grid" note="independent blocks" />
          <Stat label="ringing" value="near edges" note="truncated frequencies" accent />
          <Stat label="chroma" value="subsampled" note="colour at half resolution" />
        </StatGrid>
        <Readout>
          Re-saving a JPEG re-quantizes an already quantized block. The errors
          accumulate; keep the original if you may need to edit again.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not use JPEG for line art, screenshots or text: PNG/WebP/AVIF hold
        sharp edges better. Do not re-encode repeatedly. And never treat a
        decoded JPEG as the original signal.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const quality = useJpeg((s) => s.quality);
  const blockId = useJpeg((s) => s.block);
  const set = useJpeg((s) => s.set);
  const reset = useJpeg((s) => s.reset);
  const [uploaded, setUploaded] = useState<number[][] | null>(null);
  const block = uploaded ?? makeBlock(blockId);
  const compressed = compressBlock(block, quality);

  const loadImage = (file: File) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = BLOCK;
      canvas.height = BLOCK;
      const context = canvas.getContext("2d");
      if (context) {
        const side = Math.min(image.width, image.height);
        const sx = (image.width - side) / 2;
        const sy = (image.height - side) / 2;
        context.drawImage(image, sx, sy, side, side, 0, 0, BLOCK, BLOCK);
        const pixels = context.getImageData(0, 0, BLOCK, BLOCK).data;
        const next: number[][] = Array.from({ length: BLOCK }, () =>
          new Array<number>(BLOCK).fill(0),
        );
        for (let x = 0; x < BLOCK; x += 1) {
          for (let y = 0; y < BLOCK; y += 1) {
            const index = (x * BLOCK + y) * 4;
            const r = pixels[index] ?? 0;
            const g = pixels[index + 1] ?? 0;
            const b = pixels[index + 2] ?? 0;
            const row = next[x];
            if (row) row[y] = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
          }
        }
        setUploaded(next);
      }
      URL.revokeObjectURL(url);
    };
    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
  };

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Choose a block and a quality. There is no “correct” setting — only a
        trade between bytes and what you can still see.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {BLOCKS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`chip transition-colors hover:border-line-strong hover:text-ink ${blockId === option.id ? "text-ink" : ""}`}
                onClick={() => { setUploaded(null); set("block", option.id); }}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn btn-ghost cursor-pointer">
              Upload image
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) loadImage(file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {uploaded ? (
              <button type="button" className="btn btn-ghost" onClick={() => setUploaded(null)}>
                Use samples
              </button>
            ) : null}
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Reset
            </button>
          </div>
        </div>
        {uploaded ? (
          <p className="font-mono text-[10px] leading-5 text-faint">
            your image: centre square crop, downsampled to the 8×8 block. Nothing
            leaves the browser.
          </p>
        ) : null}
        <Slider label="Quality" value={quality} min={1} max={100} onChange={(next) => set("quality", next)} accent="var(--a1)" />
        <div className="flex flex-wrap items-start justify-center gap-8">
          <PixelGrid block={block} label="original" />
          <PixelGrid block={compressed} label={`quality ${quality}`} />
        </div>
        <Readout>
          {nonZeroCount(quantize(dct2(block), quality))} / 64 coefficients kept ·{" "}
          {Number.isFinite(psnr(block, compressed)) ? `${psnr(block, compressed).toFixed(1)} dB` : "identical"}
        </Readout>
      </Panel>
    </Beat>
  );
}

export function JpegExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => jpegStoreFromScene(scene));
  return (
    <JpegStoreProvider store={store}>
      <JpegUrlSync />
      <ExhibitShell slug="jpeg">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="jpeg" />
      </ExhibitShell>
    </JpegStoreProvider>
  );
}
