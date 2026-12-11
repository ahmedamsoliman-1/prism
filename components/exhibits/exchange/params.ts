import type { ParamSpecs } from "@/lib/url-state";

export const EXCHANGE_SPECS = {
  gi: { kind: "int", default: 0, min: 0, max: 4 },
  a: { kind: "int", default: 6, min: 1, max: 189 },
  b: { kind: "int", default: 15, min: 1, max: 189 },
  mitm: { kind: "bool", default: false },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
