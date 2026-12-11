import type { Exhibit, ExhibitAccent, ExhibitMotif } from "@/lib/exhibits";

/**
 * The one OG card, parameterised by the registry. Generated cards never go
 * stale and never need a browser in CI. Keep text ASCII: Satori's default
 * font has no glyph for every math symbol.
 */

const ACCENTS: Record<ExhibitAccent, { a: string; b: string }> = {
  rgb: { a: "#ff5c5c", b: "#38bdf8" },
  rsa: { a: "#22d3ee", b: "#a78bfa" },
  bytes: { a: "#fbbf24", b: "#38bdf8" },
  evidence: { a: "#f472b6", b: "#a78bfa" },
  signals: { a: "#fb923c", b: "#f472b6" },
  structure: { a: "#a3e635", b: "#22d3ee" },
  chance: { a: "#c084fc", b: "#fbbf24" },
};

const LINE = "rgba(255,255,255,0.10)";
const INK = "#e8eaf0";
const MUTED = "#8a90a2";
const FAINT = "#7a8092";

/** Satori's default font is safest with ASCII punctuation. */
function ascii(value: string): string {
  return value
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u00d7/g, "x");
}

function Bar({
  x,
  y,
  w,
  h,
  color,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  opacity?: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 3,
        background: color,
        opacity,
        display: "flex",
      }}
    />
  );
}

function Dot({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        background: color,
        display: "flex",
      }}
    />
  );
}

function MotifArt({ motif, a, b }: { motif: ExhibitMotif; a: string; b: string }) {
  const bars = [0.22, 0.38, 0.55, 0.78, 0.95, 0.78, 0.55, 0.38, 0.22];

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: 380,
        height: 380,
        borderRadius: 28,
        border: `1px solid ${LINE}`,
        background:
          "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.05), rgba(5,6,10,0) 70%)",
        overflow: "hidden",
      }}
    >
      {motif === "clock" ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 70,
              top: 70,
              width: 240,
              height: 240,
              borderRadius: 240,
              border: `1px solid ${LINE}`,
              display: "flex",
            }}
          />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = ((-90 + i * 30) * Math.PI) / 180;
            return (
              <Bar
                key={i}
                x={190 + 104 * Math.cos(angle) - 2}
                y={190 + 104 * Math.sin(angle) - 2}
                w={4}
                h={4}
                color={i === 7 || i === 11 ? a : FAINT}
                opacity={i === 7 || i === 11 ? 1 : 0.5}
              />
            );
          })}
          <Dot x={190} y={190} r={7} color={b} />
          <Bar x={190} y={100} w={2} h={90} color={a} />
          <Bar x={190} y={190} w={70} h={2} color={a} opacity={0.7} />
        </>
      ) : motif === "channels" ? (
        <>
          <Bar x={56} y={78} w={68} h={220} color="#ff5c5c" />
          <Bar x={140} y={140} w={68} h={158} color={a} />
          <Bar x={224} y={250} w={68} h={48} color={b} />
          <Bar x={56} y={318} w={236} h={2} color={LINE} />
        </>
      ) : motif === "byte" || motif === "lattice" ? (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <Bar
              key={i}
              x={36 + i * 40}
              y={150}
              w={28}
              h={56}
              color={i % 3 === 0 ? a : i % 3 === 1 ? b : FAINT}
              opacity={i % 3 === 2 ? 0.28 : 1}
            />
          ))}
          {motif === "lattice"
            ? Array.from({ length: 36 }, (_, i) => (
                <Dot
                  key={i}
                  x={40 + (i % 6) * 58 + (i % 3) * 4}
                  y={70 + Math.floor(i / 6) * 48}
                  r={2.5}
                  color={i % 4 === 0 ? b : a}
                />
              ))
            : null}
        </>
      ) : motif === "grid" ? (
        <>
          {Array.from({ length: 36 }, (_, i) => (
            <Bar
              key={i}
              x={42 + (i % 6) * 50}
              y={42 + Math.floor(i / 6) * 50}
              w={34}
              h={34}
              color={(i * 7 + 3) % 5 < 2 ? a : i % 3 === 0 ? b : FAINT}
              opacity={(i * 7 + 3) % 5 < 2 ? 0.9 : i % 3 === 0 ? 0.5 : 0.14}
            />
          ))}
        </>
      ) : motif === "wave" || motif === "histogram" ? (
        <>
          {bars.map((height, i) => (
            <Bar
              key={i}
              x={30 + i * 36}
              y={330 - height * 260}
              w={22}
              h={height * 260}
              color={i % 2 === 0 ? a : b}
              opacity={0.45 + height * 0.5}
            />
          ))}
          <Bar x={30} y={330} w={320} h={2} color={LINE} />
        </>
      ) : motif === "plane" ? (
        <>
          <Bar x={40} y={300} w={300} h={2} color={LINE} />
          <Bar x={70} y={40} w={2} h={260} color={LINE} />
          <div
            style={{
              position: "absolute",
              left: 70,
              top: 120,
              width: 190,
              height: 180,
              border: `2px solid ${a}`,
              transform: "skewY(-14deg)",
              display: "flex",
            }}
          />
          <Bar x={70} y={300} w={190} h={2} color={a} />
          <Bar x={260} y={300} w={2} h={180} color={b} />
        </>
      ) : motif === "tree" ? (
        <>
          <Bar x={190} y={82} w={2} h={70} color={LINE} />
          <Bar x={100} y={152} w={182} h={2} color={LINE} />
          <Bar x={100} y={152} w={2} h={64} color={LINE} />
          <Bar x={280} y={152} w={2} h={64} color={LINE} />
          <Dot x={190} y={70} r={18} color={a} />
          <Dot x={100} y={152} r={15} color={b} />
          <Dot x={280} y={152} r={15} color={b} />
          <Dot x={100} y={230} r={12} color={a} />
          <Dot x={280} y={230} r={12} color={a} />
        </>
      ) : (
        <>
          <Bar x={34} y={190} w={312} h={2} color={LINE} />
          {Array.from({ length: 11 }, (_, i) => (
            <Dot key={i} x={40 + i * 30} y={190} r={3} color={FAINT} />
          ))}
          <Dot x={96} y={190} r={9} color={a} />
          <Dot x={276} y={190} r={9} color={b} />
          <Bar x={104} y={190} w={164} h={2} color={b} opacity={0.5} />
        </>
      )}
    </div>
  );
}

export function ExhibitOG({ exhibit }: { exhibit: Exhibit }) {
  const accent = ACCENTS[exhibit.accent];
  const eyebrow = `EXHIBIT ${exhibit.index} / ${exhibit.series.toUpperCase()}`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#05060a",
        color: INK,
        padding: "64px 72px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -260,
          left: 320,
          width: 900,
          height: 900,
          display: "flex",
          background: `radial-gradient(circle at center, ${accent.a}26, rgba(5,6,10,0) 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -300,
          right: -220,
          width: 760,
          height: 760,
          display: "flex",
          background: `radial-gradient(circle at center, ${accent.b}1f, rgba(5,6,10,0) 64%)`,
        }}
      />

      <div
        style={{
          display: "flex",
          fontSize: 18,
          letterSpacing: 6,
          color: MUTED,
        }}
      >
        {eyebrow}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 640,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 78,
              lineHeight: 0.98,
              letterSpacing: -3,
              fontWeight: 700,
            }}
          >
            {ascii(exhibit.title)}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              lineHeight: 1.42,
              color: MUTED,
              marginTop: 24,
              maxWidth: 600,
            }}
          >
            {ascii(exhibit.description)}
          </div>
          <div
            style={{
              display: "flex",
              width: 150,
              height: 5,
              borderRadius: 3,
              marginTop: 28,
              background: `linear-gradient(90deg, ${accent.a}, ${accent.b})`,
            }}
          />
        </div>

        <MotifArt motif={exhibit.motif} a={accent.a} b={accent.b} />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 16,
          letterSpacing: 4,
          color: FAINT,
        }}
      >
        <div style={{ display: "flex" }}>
          PRISM / SEE WHY IT WORKS
        </div>
        <div style={{ display: "flex" }}>
          {`${exhibit.kicker} / ${ascii(exhibit.time).toUpperCase()}`}
        </div>
      </div>
    </div>
  );
}
