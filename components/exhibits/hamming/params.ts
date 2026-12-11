import type { ParamSpecs } from "@/lib/url-state";

export const HAMMING_SPECS = {
  word: { kind: "int", default: 45967, min: 0, max: 65535 },
  flip: { kind: "int", default: 0, min: 0, max: 22 },
  second: { kind: "int", default: 0, min: 0, max: 22 },
  mode: { kind: "enum", default: "single", values: ["clean", "single", "double"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
