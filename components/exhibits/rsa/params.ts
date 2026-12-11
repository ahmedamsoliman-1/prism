import type { ParamSpecs } from "@/lib/url-state";

/** Everything on /rsa that a share link can carry. */
export const RSA_SPECS = {
  p: { kind: "int", default: 61, min: 17, max: 97 },
  q: { kind: "int", default: 53, min: 17, max: 97 },
  e: { kind: "int", default: 17, min: 3, max: 97 },
  msg: { kind: "int", default: 65, min: 32, max: 126 },
  a: { kind: "int", default: 7, min: 0, max: 11 },
  k: { kind: "int", default: 5, min: 2, max: 11 },
  digits: { kind: "int", default: 6, min: 2, max: 64 },
  wrong: { kind: "bool", default: false },
  step: { kind: "int", default: 0, min: 0, max: 2 },
} satisfies ParamSpecs;
