"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * `?embed=1` hides the site nav, footer and chapter header so a single exhibit
 * can sit inside a frame. The URL stays the whole state; no accounts, no API.
 */
export function EmbedMode() {
  const params = useSearchParams();
  const embed = params.get("embed") === "1";

  useEffect(() => {
    document.documentElement.toggleAttribute("data-embed", embed);
    return () => {
      document.documentElement.removeAttribute("data-embed");
    };
  }, [embed]);

  return null;
}
