import type { ParamSpecs } from "@/lib/url-state";

export const RANDOM_SPECS = {
  seed: { kind: "int", default: 1234, min: 0, max: 999999 },
  gen: {
    kind: "enum",
    default: "mulberry32",
    values: ["mulberry32", "xorshift32", "lcg"],
  },
  count: { kind: "int", default: 400, min: 10, max: 2000 },
  bins: { kind: "int", default: 10, min: 4, max: 40 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
