"use client";

import { useMemo, useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  codeTable,
  codingGap,
  compressedBits,
  compressionRatio,
  entropyOf,
  expectedCodeLength,
  fixedBits,
  huffman,
  symbolCounts,
  type HuffmanNode,
} from "@/lib/math/entropy";
import { EntropyStoreProvider, EntropyUrlSync, entropyStoreFromScene, useEntropy } from "./store";

function TreeScene({ text }: { text: string }) {
  const root = useMemo(() => huffman(symbolCounts(text)), [text]);

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!root) {
      ctx.fillStyle = "rgba(138,144,162,0.8)";
      ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("type some text to build a tree", 24, 40);
      return;
    }

    const positions = new Map<HuffmanNode, { x: number; y: number }>();
    let leafIndex = 0;
    let maxDepth = 0;

    const walk = (node: HuffmanNode, depth: number): number => {
      maxDepth = Math.max(maxDepth, depth);
      if (node.symbol !== undefined) {
        const x = leafIndex;
        leafIndex += 1;
        positions.set(node, { x, y: depth });
        return x;
      }
      const left = node.left ? walk(node.left, depth + 1) : 0;
      const right = node.right ? walk(node.right, depth + 1) : left;
      const x = (left + right) / 2;
      positions.set(node, { x, y: depth });
      return x;
    };

    walk(root, 0);
    const leaves = Math.max(1, leafIndex);
    const left = 26;
    const right = width - 26;
    const top = 28;
    const bottom = height - 34;
    const xFor = (value: number) =>
      leaves === 1 ? (left + right) / 2 : left + (value / (leaves - 1)) * (right - left);
    const yFor = (depth: number) =>
      top + (depth / Math.max(1, maxDepth)) * (bottom - top);

    const drawEdges = (node: HuffmanNode) => {
      const point = positions.get(node);
      if (!point) return;
      for (const child of [node.left, node.right]) {
        if (!child) continue;
        const childPoint = positions.get(child);
        if (!childPoint) continue;
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(xFor(point.x), yFor(point.y));
        ctx.lineTo(xFor(childPoint.x), yFor(childPoint.y));
        ctx.stroke();
        drawEdges(child);
      }
    };

    drawEdges(root);

    // Draw nodes without recursion duplication.
    const drawAll = (node: HuffmanNode) => {
      const point = positions.get(node);
      if (point) {
        const x = xFor(point.x);
        const y = yFor(point.y);
        const isLeaf = node.symbol !== undefined;
        const radius = isLeaf ? 16 : 13;
        ctx.fillStyle = isLeaf
          ? "rgba(192,132,252,0.18)"
          : "rgba(255,255,255,0.03)";
        ctx.strokeStyle = isLeaf
          ? "rgba(192,132,252,0.9)"
          : "rgba(251,191,36,0.65)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(232,234,240,0.95)";
        ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isLeaf ? (node.symbol ?? "") : String(node.weight), x, y);
      }
      if (node.left) drawAll(node.left);
      if (node.right) drawAll(node.right);
    };

    drawAll(root);

    ctx.fillStyle = "rgba(138,144,162,0.85)";
    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillText("leaves are symbols; weights are counts", left, height - 8);
  };

  return (
    <Stage
      draw={draw}
      aspect={16 / 8}
      ariaLabel="A Huffman tree: frequent symbols sit near the root and get shorter codes."
      description={`A Huffman tree for "${text}".`}
    />
  );
}

function ColdOpen() {
  const text = useEntropy((s) => s.text);
  const counts = symbolCounts(text);
  const entropy = entropyOf(counts);
  const compressed = compressedBits(counts);
  return (
    <Beat id="cold-open" n="01" name="Cold open" title="The file shrinks because it is predictable.">
      <P>
        “ABRACADABRA” uses five symbols. A fixed code needs three bits each; a
        Huffman code gives the frequent letters shorter codes. The difference is
        not magic — it is counting.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-2xl tracking-[0.18em] text-ink">
          {Array.from(text).map((character, index) => (
            <span key={`${character}-${index}`} className="rounded border border-line px-2 py-1">
              {character}
            </span>
          ))}
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="entropy" value={`${entropy.toFixed(2)} bits`} note="per symbol" />
          <Stat label="Huffman" value={`${compressed} bits`} note="whole text" accent />
          <Stat label="fixed width" value={`${fixedBits(counts)} bits`} note="naive" />
        </StatGrid>
        <Readout>{compressionRatio(counts).toFixed(2)} of the fixed-width size</Readout>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const text = useEntropy((s) => s.text);
  const set = useEntropy((s) => s.set);
  const counts = symbolCounts(text);
  const entropy = entropyOf(counts);
  const table = codeTable(counts);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Frequent symbols get short codes.">
      <P>
        A code is a promise: no code word is a prefix of another. Huffman builds
        that promise greedily from the two least frequent symbols upward.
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
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[12px]">
            <caption className="sr-only">Huffman code table</caption>
            <thead className="text-faint">
              <tr>
                <th className="border-b border-line py-2 pr-4 font-medium">symbol</th>
                <th className="border-b border-line py-2 pr-4 font-medium">count</th>
                <th className="border-b border-line py-2 pr-4 font-medium">code</th>
                <th className="border-b border-line py-2 font-medium">bits</th>
              </tr>
            </thead>
            <tbody>
              {table.map((entry) => (
                <tr key={entry.symbol} className="text-muted">
                  <td className="border-b border-line/60 py-2 pr-4 text-ink">{entry.symbol}</td>
                  <td className="border-b border-line/60 py-2 pr-4">{entry.count}</td>
                  <td className="border-b border-line/60 py-2 pr-4 text-[var(--a1)]">{entry.code}</td>
                  <td className="border-b border-line/60 py-2">{entry.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Readout>
          entropy {entropy.toFixed(3)} bits · expected code length{" "}
          {expectedCodeLength(counts).toFixed(3)} · gap {codingGap(counts).toFixed(3)}
        </Readout>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const text = useEntropy((s) => s.text);
  const view = useEntropy((s) => s.view);
  const set = useEntropy((s) => s.set);
  const counts = symbolCounts(text);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Merge the two smallest, repeat.">
      <P>
        Start with every symbol as a leaf. Repeatedly merge the two lightest
        nodes. The tree that remains assigns short paths to heavy leaves.
      </P>
      <Panel className="flex flex-col gap-6">
        <Segmented
          label="View"
          value={view}
          options={[
            { value: "table", label: "Code table" },
            { value: "tree", label: "Tree" },
          ]}
          onChange={(next) => set("view", next)}
        />
        {view === "tree" ? (
          <TreeScene text={text} />
        ) : (
          <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {codeTable(counts).map((entry) => (
              <div key={entry.symbol} className="bg-bg p-4">
                <p className="mono-label">{entry.symbol} · {entry.count}</p>
                <p className="mt-1.5 font-mono text-sm text-[var(--a1)]">{entry.code}</p>
                <p className="mt-1 font-mono text-[10px] text-faint">{entry.length} bits</p>
              </div>
            ))}
          </div>
        )}
        <Readout>{text.length} symbols · {counts.length} distinct</Readout>
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useEntropy((s) => s.step);
  const set = useEntropy((s) => s.set);

  const steps = [
    {
      parts: [
        { tex: "H", name: "h" },
        { tex: "=" },
        { tex: "-\\sum_i p_i \\log_2 p_i", name: "sum" },
      ],
      note: "Entropy is average surprise in bits.",
    },
    {
      parts: [
        { tex: "L", name: "l" },
        { tex: "=" },
        { tex: "\\sum_i p_i \\ell_i", name: "avg" },
      ],
      note: "L is the expected code length.",
    },
    {
      parts: [
        { tex: "H", name: "h" },
        { tex: "\\le" },
        { tex: "L", name: "l" },
        { tex: "<" },
        { tex: "H + 1", name: "bound" },
      ],
      note: "Huffman is within one bit of the floor.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="Entropy is the floor; Huffman is close.">
      <P>
        The floor depends on the model. A better model — one that uses context,
        not just symbol frequencies — lowers the entropy and compresses further.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Information theory"
          describeStep={(index) => ["Entropy", "Code length", "Huffman bound"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const text = useEntropy((s) => s.text);
  const view = useEntropy((s) => s.view);
  const set = useEntropy((s) => s.set);
  const counts = symbolCounts(text);
  const entropy = entropyOf(counts);
  const ratio = compressionRatio(counts);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="The tree is the model.">
      <P>
        A Huffman tree is a statement about which symbols matter. Change the
        text and the tree changes; the entropy floor moves with it.
      </P>
      <Panel className="flex flex-col gap-6">
        <Segmented
          label="View"
          value={view === "tree" ? "tree" : "table"}
          options={[
            { value: "table", label: "Table" },
            { value: "tree", label: "Tree" },
          ]}
          onChange={(next) => set("view", next)}
        />
        {view === "tree" ? (
          <TreeScene text={text} />
        ) : (
          <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {codeTable(counts).map((entry) => (
              <div key={entry.symbol} className="bg-bg p-4">
                <p className="mono-label">{entry.symbol} · {entry.count}</p>
                <p className="mt-1.5 font-mono text-sm text-[var(--a1)]">{entry.code}</p>
                <p className="mt-1 font-mono text-[10px] text-faint">{entry.length} bits</p>
              </div>
            ))}
          </div>
        )}
        <StatGrid className="sm:grid-cols-3">
          <Stat label="entropy" value={`${entropy.toFixed(2)} b`} note="the floor" accent />
          <Stat label="compressed" value={`${compressedBits(counts)} b`} note="Huffman" />
          <Stat label="saved" value={`${Math.round((1 - ratio) * 100)}%`} note="vs fixed width" />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="A better model beats a better code.">
      <P>
        Huffman cannot beat the entropy of its model, and its model is just
        symbol frequencies. English text has structure across letters and words;
        modern compressors use that context.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="Huffman" value="frequency model" note="no context" />
          <Stat label="arithmetic" value="fractional bits" note="closer to entropy" accent />
          <Stat label="LZ / context" value="repeated strings" note="beats the symbol model" />
        </StatGrid>
        <Readout>
          Lossless compression is prediction. The more you know about what comes
          next, the fewer bits you need. A code is only as good as its model.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not hand-roll a general-purpose compressor. Use zstd, Brotli or the
        format&rsquo;s codec. Huffman is the idea to understand; arithmetic
        coding and context models are what modern tools use.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const text = useEntropy((s) => s.text);
  const view = useEntropy((s) => s.view);
  const set = useEntropy((s) => s.set);
  const reset = useEntropy((s) => s.reset);
  const counts = symbolCounts(text);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Type anything. Repeated letters get shorter codes; the tree rearranges
        around your text.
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
          <label className="btn btn-ghost cursor-pointer">
            Load text file
            <input
              type="file"
              accept=".txt,text/plain"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const value = typeof reader.result === "string" ? reader.result : "";
                  set("text", value.slice(0, 5000));
                };
                reader.readAsText(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="View"
            value={view}
            options={[
              { value: "table", label: "Table" },
              { value: "tree", label: "Tree" },
            ]}
            onChange={(next) => set("view", next)}
          />
          <span className="mono-label">{text.length} symbols</span>
        </div>
        {view === "tree" ? <TreeScene text={text} /> : null}
        <StatGrid className="sm:grid-cols-4">
          <Stat label="entropy" value={`${entropyOf(counts).toFixed(2)} b`} accent />
          <Stat label="Huffman" value={`${compressedBits(counts)} b`} />
          <Stat label="fixed" value={`${fixedBits(counts)} b`} />
          <Stat label="ratio" value={`${(compressionRatio(counts) * 100).toFixed(0)}%`} />
        </StatGrid>
      </Panel>
    </Beat>
  );
}

export function EntropyExhibit({ scene }: { scene: Record<string, string | string[] | undefined> }) {
  const [store] = useState(() => entropyStoreFromScene(scene));
  return (
    <EntropyStoreProvider store={store}>
      <EntropyUrlSync />
      <ExhibitShell slug="entropy">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="entropy" />
      </ExhibitShell>
    </EntropyStoreProvider>
  );
}
