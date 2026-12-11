"use client";

import { useEffect, useRef } from "react";
import { buildHref, type ParamSpecs, type ParamValues } from "@/lib/url-state";

/**
 * Write the current scene to the address bar (replaceState — no history
 * spam while a slider drags). Trailing debounce keeps the URL calm.
 */
export function useUrlSync<S extends ParamSpecs>(
  specs: S,
  values: ParamValues<S>,
  delayMs = 150,
): void {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      const href = buildHref(window.location.pathname, specs, values);
      if (href !== window.location.pathname + window.location.search) {
        window.history.replaceState(null, "", href);
      }
    }, delayMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [specs, values, delayMs]);
}
