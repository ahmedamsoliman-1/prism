/**
 * Miniature exhibit figures for the landing cards. Pure SVG, token-coloured
 * via the local accent variables set by .accent-rsa / .accent-rgb on the card.
 */

const TICKS = Array.from({ length: 12 }, (_, k) => {
  const angle = ((-90 + k * 30) * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    k,
    x1: 120 + 50 * cos,
    y1: 100 + 50 * sin,
    x2: 120 + 58 * cos,
    y2: 100 + 58 * sin,
  };
});

export function ClockMark() {
  return (
    <svg
      viewBox="0 0 480 200"
      className="block h-auto w-full"
      role="img"
      aria-label="A twelve-hour clock showing 7 × 5 ≡ 11 (mod 12)."
    >
      {/* dial */}
      <circle
        cx="120"
        cy="100"
        r="60"
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
      />
      {TICKS.map((t) => {
        const highlight = t.k === 7 || t.k === 11;
        return (
          <line
            key={t.k}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={highlight ? "var(--a1)" : "var(--faint)"}
            strokeWidth={highlight ? 1.6 : 1}
            opacity={highlight ? 0.95 : 0.55}
            strokeLinecap="round"
          />
        );
      })}

      {/* the walk from 7 to 11 */}
      <path
        d="M99 136.4A42 42 0 0 1 99 63.6"
        fill="none"
        stroke="var(--a1)"
        strokeWidth="1.5"
        opacity="0.9"
        strokeLinecap="round"
        className="beam"
      />
      <circle cx="99" cy="136.4" r="2.5" fill="var(--a1)" />
      <circle cx="99" cy="63.6" r="2.5" fill="var(--a2)" />

      {/* clock numerals */}
      <text
        x="84"
        y="166"
        textAnchor="middle"
        fontSize="9"
        fill="var(--muted)"
        className="font-mono"
      >
        7
      </text>
      <text
        x="84"
        y="41"
        textAnchor="middle"
        fontSize="9"
        fill="var(--muted)"
        className="font-mono"
      >
        11
      </text>

      {/* dial centre */}
      <text
        x="120"
        y="96"
        textAnchor="middle"
        fontSize="11"
        fill="var(--muted)"
        className="font-mono"
      >
        7 × 5
      </text>
      <text
        x="120"
        y="112"
        textAnchor="middle"
        fontSize="12"
        fill="var(--text)"
        className="font-mono"
      >
        ≡ 11
      </text>

      {/* worked arithmetic, right side */}
      <text x="250" y="98" fontSize="12" fill="var(--muted)" className="font-mono">
        7 × 5 = 35
      </text>
      <text x="250" y="124" fontSize="14" fill="var(--text)" className="font-mono">
        35 mod 12 ={" "}
        <tspan fill="var(--a1)" fontWeight="500">
          11
        </tspan>
      </text>
      <text x="250" y="150" fontSize="9" fill="var(--faint)">
        multiply past twelve and you wrap around
      </text>
    </svg>
  );
}

export function ChannelsMark() {
  return (
    <svg
      viewBox="0 0 480 200"
      className="block h-auto w-full"
      role="img"
      aria-label="The hex colour #FF7700 split into three channels: red 255, green 119, blue 0."
    >
      {/* title */}
      <text x="24" y="36" fontSize="14" fill="var(--text)" className="font-mono">
        #FF7700
      </text>
      <text x="24" y="56" fontSize="9" fill="var(--faint)">
        one hex string, three channels
      </text>

      {/* swatch */}
      <rect
        x="24"
        y="76"
        width="64"
        height="64"
        rx="12"
        fill="#FF7700"
        className="swatch-glow"
      />
      <text
        x="24"
        y="160"
        fontSize="9"
        fill="var(--faint)"
        className="font-mono"
      >
        rgb(255, 119, 0)
      </text>

      {/* channel rows: R 255, G 119, B 0 (track width 280 = full scale) */}
      <text x="124" y="88" textAnchor="end" fontSize="9" fill="var(--a1)" className="font-mono">
        R
      </text>
      <rect x="140" y="81" width="280" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
      <rect x="140" y="81" width="280" height="6" rx="3" fill="var(--a1)" />
      <text x="440" y="88" textAnchor="end" fontSize="9" fill="var(--muted)" className="font-mono">
        255
      </text>

      <text x="124" y="112" textAnchor="end" fontSize="9" fill="var(--a2)" className="font-mono">
        G
      </text>
      <rect x="140" y="105" width="280" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
      <rect x="140" y="105" width="130.8" height="6" rx="3" fill="var(--a2)" />
      <text x="440" y="112" textAnchor="end" fontSize="9" fill="var(--muted)" className="font-mono">
        119
      </text>

      <text x="124" y="136" textAnchor="end" fontSize="9" fill="var(--a3)" className="font-mono">
        B
      </text>
      <rect x="140" y="129" width="280" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
      <rect x="140" y="129" width="2" height="6" rx="1" fill="var(--a3)" opacity="0.7" />
      <text x="440" y="136" textAnchor="end" fontSize="9" fill="var(--muted)" className="font-mono">
        0
      </text>

      <text x="440" y="166" textAnchor="end" fontSize="9" fill="var(--faint)" className="font-mono">
        3 × 8 bits
      </text>
    </svg>
  );
}
