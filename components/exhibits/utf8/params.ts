import type { ParamSpecs } from "@/lib/url-state";

export const UTF8_SPECS = {
  text: { kind: "string", default: "A😀€" },
  cut: { kind: "int", default: 2, min: 0, max: 24 },
  start: { kind: "int", default: 2, min: 0, max: 24 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
