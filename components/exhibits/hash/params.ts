import type { ParamSpecs } from "@/lib/url-state";

export const HASH_SPECS = {
  text: { kind: "string", default: "abc" },
  bit: { kind: "int", default: 0, min: 0, max: 255 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
