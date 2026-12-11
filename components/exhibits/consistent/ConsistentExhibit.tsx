"use client";

import { useState } from "react";
import { ExitBeat } from "@/components/exhibits/ExitBeat";
import { ExhibitShell } from "@/components/exhibits/ExhibitShell";
import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Readout, Stat, StatGrid } from "@/components/exhibits/ui";
import { EquationSteps } from "@/components/kit/Equation";
import { Segmented } from "@/components/kit/Segmented";
import { Slider } from "@/components/kit/Slider";
import { Stage } from "@/components/kit/Stage";
import { StepThrough } from "@/components/kit/StepThrough";
import {
  assignments,
  buildRing,
  expectedMove,
  hashKey,
  load,
  remapRatio,
  sampleKeys,
} from "@/lib/math/consistent";
import {
  ConsistentStoreProvider,
  ConsistentUrlSync,
  consistentStoreFromScene,
  useConsistent,
} from "./store";

const NODE_NAMES = ["A", "B", "C", "D", "E", "F", "G", "H"];

function splitNodes(text: string): string[] {
  const nodes = text.split(",").map((node) => node.trim()).filter(Boolean);
  return nodes.length > 0 ? [...new Set(nodes)] : ["A"];
}

function nextNode(nodes: readonly string[]): string {
  return NODE_NAMES.find((name) => !nodes.includes(name)) ?? "Z";
}

function RingScene({
  nodes,
  replicas,
  keyCount,
  view,
}: {
  nodes: readonly string[];
  replicas: number;
  keyCount: number;
  view: string;
}) {
  const keys = sampleKeys(keyCount);
  const before = assignments(buildRing(nodes, replicas), keys);
  const next = nextNode(nodes);
  const afterNodes = view === "add" ? [...nodes, next] : nodes;
  const after = assignments(buildRing(afterNodes, replicas), keys);
  const moved = new Set(keys.filter((key) => before[key] !== after[key]));

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2 + 4;
    const radius = Math.min(width, height) * 0.36;
    const angleFor = (position: number) =>
      -Math.PI / 2 + (position / 2 ** 32) * Math.PI * 2;

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (const node of afterNodes) {
      const first = buildRing([node], replicas)[0];
      if (!first) continue;
      const angle = angleFor(first.position);
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      ctx.fillStyle =
        node === next && view === "add" ? "#f472b6" : "rgba(163,230,53,0.9)";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(232,234,240,0.95)";
      ctx.fillText(
        node,
        cx + (radius + 18) * Math.cos(angle),
        cy + (radius + 18) * Math.sin(angle),
      );
    }

    for (const key of keys) {
      const angle = angleFor(hashKey(key));
      const x = cx + (radius - 2) * Math.cos(angle);
      const y = cy + (radius - 2) * Math.sin(angle);
      const isMoved = view === "add" && moved.has(key);
      ctx.fillStyle = isMoved ? "rgba(244,114,182,0.95)" : "rgba(138,144,162,0.28)";
      ctx.beginPath();
      ctx.arc(x, y, isMoved ? 2.2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = "500 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(138,144,162,0.9)";
    ctx.fillText(`${afterNodes.length} nodes · ${replicas} replicas each`, 16, 20);
    ctx.fillStyle = "rgba(244,114,182,0.95)";
    ctx.fillText(
      view === "add" ? `${moved.size} keys would move` : "keys at rest",
      16,
      height - 12,
    );
  };

  return (
    <Stage
      draw={draw}
      aspect={1.12}
      ariaLabel={`A consistent hash ring with ${afterNodes.length} nodes and ${keyCount} keys; ${moved.size} keys move in this view.`}
      description={`${afterNodes.join(", ")} on a ring. ${
        view === "add"
          ? `Adding ${next} would move ${moved.size} of ${keyCount} keys.`
          : "Keys are placed by hash."
      }`}
    />
  );
}

function LoadBars({
  nodes,
  counts,
}: {
  nodes: readonly string[];
  counts: Record<string, number>;
}) {
  const max = Math.max(1, ...Object.values(counts));
  return (
    <div className="flex flex-col gap-2">
      {nodes.map((node) => (
        <div key={node} className="flex items-center gap-3">
          <span className="mono-label w-5">{node}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-panel-strong">
            <div
              className="h-full rounded-full bg-[var(--a1)]"
              style={{ width: `${((counts[node] ?? 0) / max) * 100}%` }}
            />
          </div>
          <span className="w-10 text-right font-mono text-[10px] text-faint">
            {counts[node] ?? 0}
          </span>
        </div>
      ))}
    </div>
  );
}

function ColdOpen() {
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const view = useConsistent((s) => s.view);
  const set = useConsistent((s) => s.set);

  return (
    <Beat id="cold-open" n="01" name="Cold open" title="Adding a server should not move everything.">
      <P>
        With a naive <Num>hash(key) % N</Num>, adding one server changes N and
        remaps almost every key. A cache stampede follows. A ring changes the
        question.
      </P>
      <Panel className="flex flex-col gap-6">
        <RingScene nodes={nodes} replicas={replicas} keyCount={keys} view={view} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="View"
            value={view}
            options={[
              { value: "current", label: "Current ring" },
              { value: "add", label: "Add a node" },
            ]}
            onChange={(next) => set("view", next)}
          />
          <span className="mono-label">
            expected {Math.round(expectedMove(nodes.length) * 100)}% move
          </span>
        </div>
      </Panel>
    </Beat>
  );
}

function Intuition() {
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const set = useConsistent((s) => s.set);
  const owners = assignments(buildRing(nodes, replicas), sampleKeys(keys));
  const counts = load(owners, nodes);

  return (
    <Beat id="intuition" n="02" name="Intuition" title="Keys and nodes share one circle.">
      <P>
        Hash a key, walk clockwise, and stop at the first node. Adding a node
        only takes the arc it now owns; every other key keeps its owner.
      </P>
      <Panel className="flex flex-col gap-6">
        <RingScene nodes={nodes} replicas={replicas} keyCount={keys} view="current" />
        <LoadBars nodes={nodes} counts={counts} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Keys" value={keys} min={20} max={500} onChange={(next) => set("keys", next)} accent="var(--a1)" />
          <Slider label="Replicas per node" value={replicas} min={1} max={200} onChange={(next) => set("replicas", next)} accent="var(--a2)" />
        </div>
      </Panel>
    </Beat>
  );
}

function Mechanism() {
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const set = useConsistent((s) => s.set);
  const before = assignments(buildRing(nodes, replicas), sampleKeys(keys));
  const next = nextNode(nodes);
  const afterNodes = [...nodes, next];
  const after = assignments(buildRing(afterNodes, replicas), sampleKeys(keys));
  const ratio = remapRatio(before, after);
  const counts = load(after, afterNodes);

  return (
    <Beat id="mechanism" n="03" name="Mechanism" title="Add the next node and count the damage.">
      <P>
        Virtual nodes give each physical node many positions on the ring. That
        evens out the arcs; without them, one node can own a huge slice by luck.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {nodes.map((node) => (
            <span key={node} className="chip text-ink">{node}</span>
          ))}
          <span className="chip text-[var(--a1)]">next: {next}</span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Keys" value={keys} min={20} max={500} onChange={(next) => set("keys", next)} accent="var(--a1)" />
          <Slider label="Replicas" value={replicas} min={1} max={200} onChange={(next) => set("replicas", next)} accent="var(--a2)" />
        </div>
        <StatGrid className="sm:grid-cols-3">
          <Stat label="keys" value={keys} />
          <Stat label={`moved by ${next}`} value={`${(ratio * 100).toFixed(1)}%`} accent />
          <Stat label="expected" value={`${(expectedMove(nodes.length) * 100).toFixed(1)}%`} note="1 / (N+1)" />
        </StatGrid>
        <LoadBars nodes={afterNodes} counts={counts} />
      </Panel>
    </Beat>
  );
}

function MathBeat() {
  const step = useConsistent((s) => s.step);
  const set = useConsistent((s) => s.set);
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const ratio = remapRatio(
    assignments(buildRing(nodes, replicas), sampleKeys(keys)),
    assignments(buildRing([...nodes, nextNode(nodes)], replicas), sampleKeys(keys)),
  );

  const steps = [
    {
      parts: [
        { tex: "\\text{owner}(k)", name: "o" },
        { tex: "=" },
        { tex: "\\text{first node clockwise from } h(k)", name: "walk" },
      ],
      note: "A key and a node live on the same circle.",
    },
    {
      parts: [
        { tex: "\\text{moved}", name: "m" },
        { tex: "\\approx" },
        { tex: "\\frac{1}{N+1}", name: "share" },
      ],
      note: "Adding one node moves one node's share.",
    },
    {
      parts: [
        { tex: "\\text{load}(n)", name: "load" },
        { tex: "\\to" },
        { tex: "\\frac{1}{N}", name: "even" },
      ],
      note: "Virtual nodes make the arcs even out.",
    },
  ];

  return (
    <Beat id="math" n="04" name="The math" title="A ring, a walk, a share.">
      <P>
        With your {nodes.length} nodes, the model expects about{" "}
        <Num>{(expectedMove(nodes.length) * 100).toFixed(1)}%</Num> of keys to
        move; this run moved <Num>{(ratio * 100).toFixed(1)}%</Num>.
      </P>
      <Panel className="flex flex-col gap-6">
        <StepThrough
          count={steps.length}
          index={step}
          onChange={(next) => set("step", next)}
          label="Consistent hashing"
          describeStep={(index) => ["Ownership", "Movement", "Load"][index] ?? "Step"}
          autoMs={1800}
        />
        <EquationSteps steps={steps} index={step} onChange={(next) => set("step", next)} />
      </Panel>
    </Beat>
  );
}

function Reveal() {
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const set = useConsistent((s) => s.set);
  const before = assignments(buildRing(nodes, replicas), sampleKeys(keys));
  const next = nextNode(nodes);
  const after = assignments(buildRing([...nodes, next], replicas), sampleKeys(keys));
  const ratio = remapRatio(before, after);

  return (
    <Beat id="reveal" n="05" name="The reveal" title="Only the new arc moves.">
      <P>
        The pink keys are the ones that change owner when <Num>{next}</Num>{" "}
        joins. Everything else stays exactly where it was. That is the entire
        point of the ring.
      </P>
      <Panel className="flex flex-col gap-6">
        <RingScene nodes={nodes} replicas={replicas} keyCount={keys} view="add" />
        <StatGrid className="sm:grid-cols-3">
          <Stat label="nodes" value={nodes.length} />
          <Stat label={`moved by ${next}`} value={`${(ratio * 100).toFixed(1)}%`} accent />
          <Stat label="unchanged" value={`${(100 - ratio * 100).toFixed(1)}%`} />
        </StatGrid>
        <Slider label="Keys in the sample" value={keys} min={20} max={500} onChange={(next) => set("keys", next)} accent="var(--a1)" />
      </Panel>
      <Note>
        Real systems add replicas, health checks and bounded-load variants. The
        ring is the idea; production ring code also handles hot keys, failed
        nodes and data migration.
      </Note>
    </Beat>
  );
}

function HowItFails() {
  return (
    <Beat id="how-it-fails" n="06" name="How it fails" title="A ring is not a load balancer by itself.">
      <P>
        Without virtual nodes, random hash placement can give one node a huge
        arc. A hot key is still hot no matter how evenly the keys are spread.
        And if a node dies, its arc does not disappear gracefully.
      </P>
      <Panel className="flex flex-col gap-5">
        <StatGrid className="sm:grid-cols-3">
          <Stat label="few replicas" value="uneven arcs" note="luck dominates" />
          <Stat label="hot key" value="hot node" note="one key, one owner" accent />
          <Stat label="node failure" value="needs repair" note="replicas + rebalance" />
        </StatGrid>
        <Readout>
          Use many virtual nodes, monitor per-node load, replicate hot keys, and
          handle failures. Consistent hashing minimizes movement; it does not
          make a cluster operation free.
        </Readout>
      </Panel>
      <Note variant="never" title="Never in production">
        Do not use a toy 32-bit hash for a real cluster. Use a well-distributed
        hash, enough virtual nodes, and the system&rsquo;s rebalance protocol.
        Test what happens when a node is added, removed and restarted.
      </Note>
    </Beat>
  );
}

function Sandbox() {
  const nodes = splitNodes(useConsistent((s) => s.nodes));
  const replicas = useConsistent((s) => s.replicas);
  const keys = useConsistent((s) => s.keys);
  const set = useConsistent((s) => s.set);
  const reset = useConsistent((s) => s.reset);
  const next = nextNode(nodes);

  return (
    <Beat id="sandbox" n="07" name="Sandbox" title="Free play.">
      <P>
        Add and remove nodes. Watch the ring and the ownership share move by
        only one node&rsquo;s worth.
      </P>
      <Panel className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          {nodes.map((node) => (
            <span key={node} className="chip text-ink">{node}</span>
          ))}
          <button
            type="button"
            className="chip hover:text-ink"
            onClick={() => set("nodes", [...nodes, next].join(","))}
            disabled={nodes.length >= NODE_NAMES.length}
          >
            + {next}
          </button>
          <button
            type="button"
            className="chip hover:text-ink"
            onClick={() => {
              if (nodes.length <= 1) return;
              set("nodes", nodes.slice(0, -1).join(","));
            }}
          >
            − remove
          </button>
          <button type="button" className="btn btn-ghost ml-auto" onClick={reset}>
            Reset
          </button>
        </div>
        <RingScene nodes={nodes} replicas={replicas} keyCount={keys} view="current" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Replicas" value={replicas} min={1} max={200} onChange={(next) => set("replicas", next)} accent="var(--a1)" />
          <Slider label="Keys" value={keys} min={20} max={500} onChange={(next) => set("keys", next)} accent="var(--a2)" />
        </div>
        <Readout>
          {nodes.length} nodes · {replicas} replicas · {keys} keys · expected move {Math.round(expectedMove(nodes.length) * 100)}%
        </Readout>
      </Panel>
    </Beat>
  );
}

export function ConsistentExhibit({
  scene,
}: {
  scene: Record<string, string | string[] | undefined>;
}) {
  const [store] = useState(() => consistentStoreFromScene(scene));
  return (
    <ConsistentStoreProvider store={store}>
      <ConsistentUrlSync />
      <ExhibitShell slug="consistent-hashing">
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <ExitBeat slug="consistent-hashing" />
      </ExhibitShell>
    </ConsistentStoreProvider>
  );
}
