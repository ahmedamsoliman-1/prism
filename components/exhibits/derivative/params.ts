import type { ParamSpecs } from "@/lib/url-state";

export const DERIVATIVE_SPECS = {
  preset: {
    kind: "enum",
    default: "cubic",
    values: ["cubic", "sine", "exp", "kink"],
  },
  /** x × 100, so the URL stays an integer. */
  x100: { kind: "int", default: 100, min: -600, max: 600 },
  /** h × 100. */
  h100: { kind: "int", default: 50, min: 1, max: 200 },
  zoom: { kind: "int", default: 0, min: 0, max: 6 },
  secant: { kind: "bool", default: true },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
