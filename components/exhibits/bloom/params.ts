import type { ParamSpecs } from "@/lib/url-state";

export const BLOOM_SPECS = {
  size: { kind: "int", default: 64, min: 16, max: 256 },
  hashes: { kind: "int", default: 3, min: 1, max: 6 },
  items: { kind: "string", default: "apple,banana,cherry" },
  query: { kind: "string", default: "grape" },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
