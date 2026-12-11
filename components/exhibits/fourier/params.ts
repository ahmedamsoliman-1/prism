import type { ParamSpecs } from "@/lib/url-state";

export const FOURIER_SPECS = {
  harm: { kind: "int", default: 9, min: 1, max: 64 },
  show: { kind: "enum", default: "both", values: ["both", "time", "spectrum"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
