import type { ParamSpecs } from "@/lib/url-state";

export const BELL_SPECS = {
  dice: { kind: "int", default: 2, min: 1, max: 12 },
  sides: { kind: "int", default: 6, min: 2, max: 12 },
  mode: { kind: "enum", default: "exact", values: ["exact", "sample"] },
  samples: { kind: "int", default: 1000, min: 100, max: 5000 },
  seed: { kind: "int", default: 1234, min: 0, max: 9999 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
