import type { ParamSpecs } from "@/lib/url-state";

export const ENTROPY_SPECS = {
  text: { kind: "string", default: "ABRACADABRA" },
  view: { kind: "enum", default: "table", values: ["table", "tree"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
