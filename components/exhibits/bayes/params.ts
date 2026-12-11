import type { ParamSpecs } from "@/lib/url-state";

export const BAYES_SPECS = {
  /** Prevalence per 1,000 people. */
  prev: { kind: "int", default: 1, min: 1, max: 500 },
  sens: { kind: "int", default: 99, min: 50, max: 100 },
  spec: { kind: "int", default: 99, min: 50, max: 100 },
  tests: { kind: "int", default: 1, min: 1, max: 3 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
