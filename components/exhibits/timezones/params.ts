import type { ParamSpecs } from "@/lib/url-state";

export const TIMEZONE_SPECS = {
  day: { kind: "int", default: 14, min: 0, max: 364 },
  hour: { kind: "int", default: 12, min: 0, max: 23 },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
