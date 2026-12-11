import type { ParamSpecs } from "@/lib/url-state";

export const FLOAT_SPECS = {
  a: {
    kind: "string",
    default: "0.1",
    pattern: /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/,
  },
  b: {
    kind: "string",
    default: "0.2",
    pattern: /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/,
  },
  mag: { kind: "int", default: 0, min: 0, max: 16 },
  n: { kind: "int", default: 10, min: 1, max: 1000 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
