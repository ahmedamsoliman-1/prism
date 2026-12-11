import { ImageResponse } from "next/og";
import { prismMarkDataUri } from "@/components/og/assets";

export const alt = "Prism — interactive exhibits that make hidden math visible";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#05060a",
          color: "#e8eaf0",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-280px",
            left: "340px",
            width: "900px",
            height: "900px",
            display: "flex",
            background:
              "radial-gradient(circle at center, rgba(34,211,238,0.16), rgba(5,6,10,0) 62%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-240px",
            width: "820px",
            height: "820px",
            display: "flex",
            background:
              "radial-gradient(circle at center, rgba(167,139,250,0.12), rgba(5,6,10,0) 62%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px 80px",
            width: "100%",
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "26px",
              maxWidth: "640px",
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
              Interactive math exhibits
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "92px",
                lineHeight: 1,
                letterSpacing: "-4px",
                fontWeight: 700,
              }}
            >
              See why it works.
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "28px",
                lineHeight: 1.45,
                color: "#8a90a2",
                maxWidth: "600px",
              }}
            >
              Take apart floats, UTF-8, RSA, RGB, hashes and Fourier with your
              hands. No sign-up, no video, no backend.
            </div>
            <div
              style={{
                display: "flex",
                width: "150px",
                height: "4px",
                borderRadius: "2px",
                background: "linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6)",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "17px",
              letterSpacing: "6px",
              color: "#7a8092",
              textTransform: "uppercase",
            }}
          >
            Prism · prism.aamsdn.space
          </div>
        </div>

        <img
          src={prismMarkDataUri()}
          width={380}
          height={380}
          alt=""
          style={{
            position: "absolute",
            right: "56px",
            bottom: "82px",
            opacity: 0.92,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
