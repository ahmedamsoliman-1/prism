import type { ParamSpecs } from "@/lib/url-state";

export const TWOS_SPECS = {
  x: { kind: "int", default: 127, min: 0, max: 255 },
  y: { kind: "int", default: 1, min: 0, max: 255 },
  op: { kind: "enum", default: "add", values: ["add", "sub"] },
  signed: { kind: "bool", default: true },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
