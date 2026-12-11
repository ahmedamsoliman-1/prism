"use client";

import { useShallow } from "zustand/react/shallow";
import { useUrlSync } from "@/lib/use-url-sync";
import { useRsaStore, type RsaState } from "./store";
import { RSA_SPECS } from "./params";

/** Renders nothing; keeps the address bar in sync with the scene. */
export function RsaUrlSync() {
  const values = useRsaStore(
    useShallow((state: RsaState) => ({
      p: state.p,
      q: state.q,
      e: state.e,
      msg: state.msg,
      a: state.a,
      k: state.k,
      digits: state.digits,
      wrong: state.wrong,
      step: state.step,
    })),
  );

  useUrlSync(RSA_SPECS, values);
  return null;
}
