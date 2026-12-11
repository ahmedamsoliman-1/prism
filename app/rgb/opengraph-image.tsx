import { ImageResponse } from "next/og";

export const alt = "The Spectrum — Prism's RGB exhibit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHANNELS = [
  { label: "R", value: "255", color: "#ff5c5c", width: "100%" },
  { label: "G", value: "119", color: "#52f28b", width: "46.7%" },
  { label: "B", value: "0", color: "#5b7cff", width: "1.5%" },
];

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
            top: "-240px",
            right: "-80px",
            width: "980px",
            height: "980px",
            display: "flex",
            background:
              "radial-gradient(circle at center, rgba(255,119,0,0.17), rgba(5,6,10,0) 62%)",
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
            Exhibit 01 · RGB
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
            The Spectrum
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
            Three bytes, additive light, and the curve your screen hides from
            you.
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              marginTop: "14px",
              width: "420px",
            }}
          >
            {CHANNELS.map((channel) => (
              <div
                key={channel.label}
                style={{ display: "flex", alignItems: "center", gap: "14px" }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "16px",
                    color: "#8a90a2",
                    width: "18px",
                  }}
                >
                  {channel.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    width: "330px",
                    height: "8px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.08)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      width: channel.width,
                      height: "8px",
                      borderRadius: "4px",
                      backgroundColor: channel.color,
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "16px",
                    color: "#e8eaf0",
                    width: "40px",
                  }}
                >
                  {channel.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "18px",
            marginRight: "30px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "300px",
              height: "300px",
              borderRadius: "44px",
              backgroundColor: "#ff7700",
              boxShadow: "0 0 90px rgba(255,119,0,0.35)",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              letterSpacing: "2px",
              color: "#e8eaf0",
            }}
          >
            #ff7700
          </div>
          <div style={{ display: "flex", fontSize: "17px", color: "#7a8092" }}>
            rgb(255, 119, 0)
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
