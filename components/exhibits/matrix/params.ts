import type { ParamSpecs } from "@/lib/url-state";

export const MATRIX_SPECS = {
  a: { kind: "int", default: 100, min: -250, max: 250 },
  b: { kind: "int", default: 0, min: -250, max: 250 },
  c: { kind: "int", default: 0, min: -250, max: 250 },
  d: { kind: "int", default: 100, min: -250, max: 250 },
  preset: {
    kind: "enum",
    default: "identity",
    values: ["identity", "rotate", "scale", "shear", "flip", "custom"],
  },
  show: { kind: "enum", default: "grid", values: ["grid", "unit"] },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
