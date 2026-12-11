"use client";

import { useShallow } from "zustand/react/shallow";
import { useUrlSync } from "@/lib/use-url-sync";
import { useRgbStore, type RgbStoreState } from "./store";
import { RGB_SPECS } from "./params";

/** Renders nothing; keeps the address bar in sync with the scene. */
export function RgbUrlSync() {
  const values = useRgbStore(
    useShallow((state: RgbStoreState) => ({
      r: state.r,
      g: state.g,
      b: state.b,
      ch: state.ch,
      step: state.step,
      mode: state.mode,
      bg: state.bg,
      fg: state.fg,
      ord: state.ord,
      rx: state.rx,
      ry: state.ry,
      gx: state.gx,
      gy: state.gy,
      bx: state.bx,
      by: state.by,
    })),
  );

  useUrlSync(RGB_SPECS, values);
  return null;
}
