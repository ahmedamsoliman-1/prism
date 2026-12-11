/** Small shared helpers. Keep this file boring. */

/** Join class names, dropping falsy values. */
export function joinClasses(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}

/** 16777216 -> "16,777,216" — every displayed integer goes through this. */
export function formatInt(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}
