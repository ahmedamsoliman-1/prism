import { ImageResponse } from "next/og";

export const alt = "The Lock — Prism's RSA exhibit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DIAL_SIZE = 320;
const CENTER = DIAL_SIZE / 2;
const RADIUS = 132;

const DOTS = Array.from({ length: 12 }, (_, index) => {
  const angle = ((-90 + index * 30) * Math.PI) / 180;
  return {
    index,
    x: CENTER + RADIUS * Math.cos(angle),
    y: CENTER + RADIUS * Math.sin(angle),
  };
});

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#05060a",
          color: "#e8eaf0",
          position: "relative",
          overflow: "hidden",
          padding: "0 80px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-220px",
            right: "-40px",
            width: "940px",
            height: "940px",
            display: "flex",
            background:
              "radial-gradient(circle at center, rgba(34,211,238,0.14), rgba(5,6,10,0) 62%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "600px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "19px",
              letterSpacing: "7px",
              color: "#8a90a2",
              textTransform: "uppercase",
            }}
          >
            Exhibit 02 · RSA
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "84px",
              lineHeight: 1,
              letterSpacing: "-3px",
              fontWeight: 700,
            }}
          >
            The Lock
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "27px",
              lineHeight: 1.45,
              color: "#8a90a2",
              maxWidth: "540px",
            }}
          >
            Clock arithmetic, modular inverses, and the one-way street that
            keeps the lock shut.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              color: "#8a90a2",
              marginTop: "10px",
            }}
          >
            7 × 5 = 35  ·  mod 12 = 11
          </div>
          <div
            style={{
              display: "flex",
              width: "150px",
              height: "4px",
              borderRadius: "2px",
              background: "linear-gradient(90deg, #22d3ee, #a78bfa)",
            }}
          />
        </div>

        <div
          style={{
            position: "relative",
            width: `${DIAL_SIZE}px`,
            height: `${DIAL_SIZE}px`,
            display: "flex",
            marginRight: "60px",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: `${DIAL_SIZE}px`,
              height: `${DIAL_SIZE}px`,
              borderRadius: `${CENTER}px`,
              border: "1px solid rgba(255,255,255,0.16)",
              display: "flex",
            }}
          />
          {DOTS.map((dot) => {
            const highlighted = dot.index === 7 || dot.index === 11;
            const color =
              dot.index === 7
                ? "#22d3ee"
                : dot.index === 11
                  ? "#a78bfa"
                  : "#3a3f4d";
            const dotSize = highlighted ? 14 : 8;
            return (
              <div
                key={dot.index}
                style={{
                  position: "absolute",
                  left: `${dot.x - dotSize / 2}px`,
                  top: `${dot.y - dotSize / 2}px`,
                  width: `${dotSize}px`,
                  height: `${dotSize}px`,
                  borderRadius: `${dotSize / 2}px`,
                  backgroundColor: color,
                  display: "flex",
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              left: `${CENTER - 40}px`,
              top: `${CENTER - 20}px`,
              width: "80px",
              display: "flex",
              justifyContent: "center",
              fontSize: "16px",
              color: "#7a8092",
            }}
          >
            mod 12
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
