import type { ParamSpecs } from "@/lib/url-state";

export const JPEG_SPECS = {
  quality: { kind: "int", default: 25, min: 1, max: 100 },
  block: { kind: "int", default: 0, min: 0, max: 3 },
  show: { kind: "enum", default: "pixels", values: ["pixels", "freq"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
