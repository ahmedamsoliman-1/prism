import type { ParamSpecs } from "@/lib/url-state";

/** Default scene: #FF7700, like the cold open promises. */
export const RGB_DEFAULTS = { r: 255, g: 119, b: 0 } as const;

/** The reveal beat's default disc positions, 0–100 of the frame. */
export const RGB_DISC_DEFAULTS = {
  rx: 38,
  ry: 42,
  gx: 62,
  gy: 40,
  bx: 50,
  by: 64,
} as const;

/** Six primaries: same 255 value, wildly different brightness. */
export const RGB_PALETTE = [
  "#00ff00",
  "#0000ff",
  "#ff0000",
  "#ffff00",
  "#ff00ff",
  "#00ffff",
] as const;

/** Everything on /rgb that a share link can carry. */
export const RGB_SPECS = {
  r: { kind: "int", default: RGB_DEFAULTS.r, min: 0, max: 255 },
  g: { kind: "int", default: RGB_DEFAULTS.g, min: 0, max: 255 },
  b: { kind: "int", default: RGB_DEFAULTS.b, min: 0, max: 255 },
  ch: { kind: "int", default: 0, min: 0, max: 2 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
  mode: { kind: "enum", default: "srgb", values: ["srgb", "linear"] },
  bg: { kind: "enum", default: "black", values: ["black", "white"] },
  fg: {
    kind: "enum",
    default: "000000",
    values: ["000000", "808080", "e8eaf0", "ffffff"],
  },
  ord: {
    kind: "string",
    default: "012345",
    pattern: /^[0-5]{6}$/,
  },
  rx: { kind: "int", default: RGB_DISC_DEFAULTS.rx, min: 4, max: 96 },
  ry: { kind: "int", default: RGB_DISC_DEFAULTS.ry, min: 4, max: 96 },
  gx: { kind: "int", default: RGB_DISC_DEFAULTS.gx, min: 4, max: 96 },
  gy: { kind: "int", default: RGB_DISC_DEFAULTS.gy, min: 4, max: 96 },
  bx: { kind: "int", default: RGB_DISC_DEFAULTS.bx, min: 4, max: 96 },
  by: { kind: "int", default: RGB_DISC_DEFAULTS.by, min: 4, max: 96 },
} satisfies ParamSpecs;
