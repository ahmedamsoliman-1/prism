import type { ParamSpecs } from "@/lib/url-state";

export const CONSISTENT_SPECS = {
  nodes: { kind: "string", default: "A,B,C" },
  replicas: { kind: "int", default: 40, min: 1, max: 200 },
  keys: { kind: "int", default: 200, min: 20, max: 500 },
  view: { kind: "enum", default: "current", values: ["current", "add"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
