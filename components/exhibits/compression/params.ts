import type { ParamSpecs } from "@/lib/url-state";

export const COMPRESSION_SPECS = {
  text: {
    kind: "string",
    default: "TOBEORNOTTOBEORTOBEORNOTTOBEORNOTTOBEORNOT",
  },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
