import type { ReactElement, ReactNode } from "react";
import type { ExhibitMotif } from "@/lib/exhibits";

/**
 * One small, pure-SVG figure per motif. Used on landing cards, the exhibit
 * index and nowhere that needs motion. Colours come from the local accent
 * variables (`--a1`, `--a2`) set by `.accent-*` on the card.
 */

const INK = "var(--text)";
const MUTED = "var(--muted)";
const FAINT = "var(--faint)";
const LINE = "rgba(255,255,255,0.08)";

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 480 200"
      className="block h-auto w-full"
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  );
}

function Channels() {
  return (
    <Frame label="The hex colour #FF7700 split into three channels.">
      <text x="24" y="34" fontSize="14" fill={INK} className="font-mono">
        #FF7700
      </text>
      <text x="24" y="53" fontSize="9" fill={FAINT}>
        one hex string, three channels
      </text>
      <rect x="24" y="72" width="60" height="60" rx="12" fill="#FF7700" />
      {[
        { channel: "R", value: 255, ratio: 1, color: "var(--a1)" },
        { channel: "G", value: 119, ratio: 119 / 255, color: "var(--a2)" },
        { channel: "B", value: 0, ratio: 0, color: "var(--rgb-b)" },
      ].map((row, i) => (
        <g key={row.channel}>
          <text x="124" y={84 + i * 24} textAnchor="end" fontSize="9" fill={row.color} className="font-mono">
            {row.channel}
          </text>
          <rect x="140" y={77 + i * 24} width="280" height="6" rx="3" fill={LINE} />
          <rect x="140" y={77 + i * 24} width={Math.max(2, 280 * row.ratio)} height="6" rx="3" fill={row.color} />
          <text x="440" y={84 + i * 24} textAnchor="end" fontSize="9" fill={MUTED} className="font-mono">
            {row.value}
          </text>
        </g>
      ))}
      <text x="440" y="164" textAnchor="end" fontSize="9" fill={FAINT} className="font-mono">
        3 x 8 bits
      </text>
    </Frame>
  );
}

function Clock() {
  return (
    <Frame label="A clock dial showing modular multiplication wrapping around.">
      <circle cx="108" cy="104" r="58" fill="none" stroke={LINE} />
      {Array.from({ length: 12 }, (_, k) => {
        const angle = ((-90 + k * 30) * Math.PI) / 180;
        const lit = k === 7 || k === 11;
        return (
          <line
            key={k}
            x1={108 + 48 * Math.cos(angle)}
            y1={104 + 48 * Math.sin(angle)}
            x2={108 + 56 * Math.cos(angle)}
            y2={104 + 56 * Math.sin(angle)}
            stroke={lit ? "var(--a1)" : FAINT}
            strokeWidth={lit ? 1.6 : 1}
            opacity={lit ? 0.95 : 0.5}
            strokeLinecap="round"
          />
        );
      })}
      <path d="M88 138A40 40 0 0 1 88 70" fill="none" stroke="var(--a1)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="88" cy="138" r="2.5" fill="var(--a1)" />
      <circle cx="88" cy="70" r="2.5" fill="var(--a2)" />
      <text x="108" y="100" textAnchor="middle" fontSize="10" fill={MUTED} className="font-mono">
        7 x 5
      </text>
      <text x="108" y="116" textAnchor="middle" fontSize="12" fill={INK} className="font-mono">
        = 11 (mod 12)
      </text>
      <text x="228" y="92" fontSize="11" fill={MUTED} className="font-mono">
        35 mod 12 = 11
      </text>
      <text x="228" y="116" fontSize="9" fill={FAINT}>
        multiply past twelve and wrap
      </text>
      <text x="228" y="140" fontSize="9" fill={FAINT}>
        easy forward, brutal back
      </text>
    </Frame>
  );
}

function Byte() {
  const bits = "11110000";
  return (
    <Frame label="A byte drawn as eight bit cells, with its hex and decimal readouts.">
      {Array.from(bits).map((bit, i) => (
        <g key={i}>
          <rect
            x={26 + i * 34}
            y={64}
            width="26"
            height="38"
            rx="6"
            fill={bit === "1" ? "color-mix(in oklab, var(--a1) 16%, transparent)" : "rgba(255,255,255,0.02)"}
            stroke={bit === "1" ? "var(--a1)" : LINE}
          />
          <text x={39 + i * 34} y={88} textAnchor="middle" fontSize="13" fill={bit === "1" ? INK : FAINT} className="font-mono">
            {bit}
          </text>
        </g>
      ))}
      <text x="26" y="42" fontSize="9" fill={FAINT} className="font-mono">
        8 switches
      </text>
      <text x="26" y="132" fontSize="11" fill={MUTED} className="font-mono">
        0x{Number.parseInt(bits, 2).toString(16).toUpperCase().padStart(2, "0")} = {Number.parseInt(bits, 2)}
      </text>
      <text x="26" y="156" fontSize="9" fill={FAINT}>
        one byte, three views, same number
      </text>
      <text x="330" y="88" fontSize="12" fill="var(--a2)" className="font-mono">
        {"->"} 4 bytes
      </text>
      <text x="330" y="108" fontSize="9" fill={FAINT}>
        when the character needs them
      </text>
    </Frame>
  );
}

function Grid() {
  return (
    <Frame label="A grid of cells with one bit flipped and half the grid changing.">
      {Array.from({ length: 8 * 5 }, (_, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const on = (i * 7 + 3) % 5 < 2;
        return (
          <rect
            key={i}
            x={28 + col * 26}
            y={46 + row * 24}
            width="18"
            height="16"
            rx="3"
            fill={on ? "color-mix(in oklab, var(--a1) 22%, transparent)" : "rgba(255,255,255,0.03)"}
            stroke={on ? "var(--a1)" : LINE}
          />
        );
      })}
      <text x="26" y="32" fontSize="9" fill={FAINT} className="font-mono">
        input
      </text>
      <text x="26" y="176" fontSize="9" fill={FAINT}>
        flip one bit
      </text>
      <path d="M250 90h40" stroke={MUTED} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M284 85l6 5-6 5" fill="none" stroke={MUTED} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="300" y="32" fontSize="9" fill={FAINT} className="font-mono">
        digest
      </text>
      {Array.from({ length: 6 * 5 }, (_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const on = (i * 11 + 1) % 3 < 1;
        return (
          <rect
            key={i}
            x={300 + col * 24}
            y={46 + row * 24}
            width="16"
            height="16"
            rx="3"
            fill={on ? "color-mix(in oklab, var(--a2) 24%, transparent)" : "rgba(255,255,255,0.03)"}
            stroke={on ? "var(--a2)" : LINE}
          />
        );
      })}
      <text x="300" y="176" fontSize="9" fill={FAINT}>
        half the bits change
      </text>
    </Frame>
  );
}

function Wave() {
  const pathFor = (amp: number, freq: number, phase = 0) => {
    let d = "";
    for (let x = 0; x <= 300; x += 3) {
      const y = 100 - amp * Math.sin((x / 300) * Math.PI * 2 * freq + phase);
      d += `${x === 0 ? "M" : "L"}${30 + x} ${y}`;
    }
    return d;
  };
  return (
    <Frame label="A square wave approximated by sine harmonics, beside its spectrum bars.">
      <path d={pathFor(40, 1)} fill="none" stroke={FAINT} strokeWidth="1" />
      <path d={pathFor(13, 3)} fill="none" stroke={MUTED} strokeWidth="1" opacity="0.5" />
      <path d={pathFor(8, 5)} fill="none" stroke={MUTED} strokeWidth="1" opacity="0.35" />
      <path
        d="M30 100h30V60h60V140h60V60h60V140h60v-40h20"
        fill="none"
        stroke="var(--a1)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <text x="30" y="176" fontSize="9" fill={FAINT} className="font-mono">
        time
      </text>
      {[1, 3, 5, 7, 9].map((h, i) => (
        <rect
          key={h}
          x={360 + i * 22}
          y={140 - 52 / h}
          width="12"
          height={52 / h}
          rx="2"
          fill="var(--a2)"
          opacity={0.9 - i * 0.12}
        />
      ))}
      <text x="360" y="176" fontSize="9" fill={FAINT} className="font-mono">
        frequency
      </text>
    </Frame>
  );
}

function Plane() {
  return (
    <Frame label="Two basis vectors and the unit square transformed into a parallelogram.">
      <line x1="40" y1="150" x2="270" y2="150" stroke={LINE} />
      <line x1="80" y1="180" x2="80" y2="34" stroke={LINE} />
      <path d="M80 150 210 150 210 40 80 40Z" fill="rgba(255,255,255,0.02)" stroke={LINE} strokeDasharray="3 4" />
      <path d="M80 150 220 132 250 52 110 70Z" fill="color-mix(in oklab, var(--a1) 10%, transparent)" stroke="var(--a1)" strokeWidth="1.4" />
      <path d="M80 150 220 132" stroke="var(--a1)" strokeWidth="2" strokeLinecap="round" />
      <path d="M80 150 110 70" stroke="var(--a2)" strokeWidth="2" strokeLinecap="round" />
      <text x="224" y="128" fontSize="9" fill="var(--a1)" className="font-mono">
        (a, c)
      </text>
      <text x="114" y="66" fontSize="9" fill="var(--a2)" className="font-mono">
        (b, d)
      </text>
      <text x="300" y="96" fontSize="11" fill={INK} className="font-mono">
        matrix(a,b,c,d,e,f)
      </text>
      <text x="300" y="118" fontSize="9" fill={FAINT}>
        where the basis lands
      </text>
      <text x="300" y="140" fontSize="9" fill={FAINT}>
        area x |ad - bc|
      </text>
    </Frame>
  );
}

function Histogram() {
  const bars = [8, 14, 24, 38, 54, 66, 54, 38, 24, 14, 8];
  return (
    <Frame label="Dice sums piling into a bell-shaped histogram.">
      {bars.map((height, i) => (
        <rect
          key={i}
          x={60 + i * 32}
          y={160 - height * 1.7}
          width="22"
          height={height * 1.7}
          rx="3"
          fill="var(--a1)"
          opacity={0.35 + (height / 66) * 0.6}
        />
      ))}
      <line x1="52" y1="161" x2="440" y2="161" stroke={LINE} />
      <text x="60" y="182" fontSize="9" fill={FAINT} className="font-mono">
        2 dice
      </text>
      <text x="330" y="60" fontSize="11" fill={MUTED} className="font-mono">
        mean 7
      </text>
      <text x="330" y="80" fontSize="9" fill={FAINT}>
        more dice, smoother bell
      </text>
      <text x="330" y="100" fontSize="9" fill={FAINT}>
        input shape forgotten
      </text>
      <text x="62" y="48" fontSize="9" fill={FAINT}>
        1 die was flat
      </text>
    </Frame>
  );
}

function Line() {
  return (
    <Frame label="A number line with representable ticks and a value falling between two of them.">
      <line x1="30" y1="110" x2="450" y2="110" stroke={MUTED} strokeWidth="1" />
      {Array.from({ length: 15 }, (_, i) => (
        <line key={i} x1={40 + i * 28} y1="104" x2={40 + i * 28} y2="116" stroke={FAINT} />
      ))}
      <circle cx="152" cy="110" r="4" fill="var(--a1)" />
      <text x="152" y="88" textAnchor="middle" fontSize="10" fill={INK} className="font-mono">
        0.1
      </text>
      <circle cx="188" cy="110" r="4" fill="var(--a1)" />
      <text x="188" y="88" textAnchor="middle" fontSize="10" fill={INK} className="font-mono">
        0.2
      </text>
      <circle cx="340" cy="110" r="4" fill="var(--a2)" />
      <text x="340" y="88" textAnchor="middle" fontSize="10" fill="var(--a2)" className="font-mono">
        0.3?
      </text>
      <path d="M196 110h136" stroke="var(--a2)" strokeWidth="1" strokeDasharray="3 4" />
      <text x="264" y="134" textAnchor="middle" fontSize="9" fill={FAINT} className="font-mono">
        0.30000000000000004
      </text>
      <text x="30" y="158" fontSize="9" fill={FAINT}>
        the ticks are representable doubles; the gap is the point
      </text>
      <text x="30" y="44" fontSize="9" fill={FAINT} className="font-mono">
        64 bits cannot hold every decimal
      </text>
    </Frame>
  );
}

function Curve() {
  return (
    <Frame label="A curve with a tangent line, and a zoom box around the point.">
      <path
        d="M40 150C110 150 120 60 190 60S270 140 330 120 410 52 450 52"
        fill="none"
        stroke="var(--a1)"
        strokeWidth="1.8"
      />
      <line x1="140" y1="170" x2="240" y2="40" stroke="var(--a2)" strokeWidth="1.4" strokeDasharray="4 4" />
      <circle cx="190" cy="60" r="4" fill="var(--a2)" />
      <rect x="174" y="44" width="32" height="32" rx="4" fill="none" stroke={MUTED} strokeDasharray="3 3" />
      <text x="42" y="176" fontSize="9" fill={FAINT} className="font-mono">
        x
      </text>
      <text x="196" y="36" fontSize="10" fill={INK} className="font-mono">
        tangent = best line
      </text>
      <text x="330" y="176" fontSize="9" fill={FAINT}>
        zoom 1000x and it is straight
      </text>
    </Frame>
  );
}

function Tree() {
  const nodes = [
    { x: 240, y: 44, label: "1.0" },
    { x: 156, y: 94, label: "0.45" },
    { x: 324, y: 94, label: "0.55" },
    { x: 108, y: 146, label: "A" },
    { x: 204, y: 146, label: "B" },
    { x: 276, y: 146, label: "C" },
    { x: 372, y: 146, label: "D" },
  ];
  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ];
  return (
    <Frame label="A Huffman tree: frequent symbols sit close to the root.">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a]!.x}
          y1={nodes[a]!.y}
          x2={nodes[b]!.x}
          y2={nodes[b]!.y}
          stroke={LINE}
        />
      ))}
      {nodes.map((node, i) => (
        <g key={i}>
          <circle
            cx={node.x}
            cy={node.y}
            r={i < 3 ? 16 : 15}
            fill={i < 3 ? "color-mix(in oklab, var(--a1) 12%, transparent)" : "rgba(255,255,255,0.03)"}
            stroke={i < 3 ? "var(--a1)" : "var(--a2)"}
          />
          <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="9" fill={INK} className="font-mono">
            {node.label}
          </text>
        </g>
      ))}
      <text x="42" y="182" fontSize="9" fill={FAINT}>
        short codes for frequent symbols; entropy is the floor
      </text>
    </Frame>
  );
}

function Lattice() {
  return (
    <Frame label="Points from a pseudo-random generator forming a lattice of diagonal lines.">
      {Array.from({ length: 9 }, (_, row) =>
        Array.from({ length: 9 }, (_, col) => {
          const i = row * 9 + col;
          return (
            <circle
              key={i}
              cx={64 + col * 36 + ((i * 7) % 9)}
              cy={40 + row * 15}
              r="2.2"
              fill={i % 5 === 0 ? "var(--a2)" : "var(--a1)"}
              opacity={0.55 + (i % 3) * 0.15}
            />
          );
        }),
      )}
      <text x="40" y="186" fontSize="9" fill={FAINT} className="font-mono">
        seed 1234 - same lattice every time
      </text>
      <text x="350" y="56" fontSize="10" fill={INK} className="font-mono">
        x[n+1] = f(x[n])
      </text>
      <text x="350" y="76" fontSize="9" fill={FAINT}>
        a recipe, not a dice
      </text>
    </Frame>
  );
}

const MOTIFS: Record<ExhibitMotif, () => ReactElement> = {
  channels: Channels,
  clock: Clock,
  byte: Byte,
  grid: Grid,
  wave: Wave,
  plane: Plane,
  histogram: Histogram,
  line: Line,
  curve: Curve,
  tree: Tree,
  lattice: Lattice,
};

export function MotifMark({ motif }: { motif: ExhibitMotif }) {
  const Figure = MOTIFS[motif];
  return <Figure />;
}
