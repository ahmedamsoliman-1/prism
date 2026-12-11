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

function trim(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Seconds in words a human can hold: "10 µs", "1.5 min", "1 day",
 * "1k years", "2.4e+10 years". The Wall's axis and readouts use this.
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  if (seconds === 0) return "0 s";
  if (seconds < 1e-6) return `${trim(seconds * 1e9)} ns`;
  if (seconds < 1e-3) return `${trim(seconds * 1e6)} µs`;
  if (seconds < 1) return `${trim(seconds * 1e3)} ms`;
  if (seconds < 60) return `${trim(seconds)} s`;

  const minutes = seconds / 60;
  if (minutes < 60) return `${trim(minutes)} min`;

  const hours = minutes / 60;
  if (hours < 24) return `${trim(hours)} h`;

  const days = hours / 24;
  if (days < 365) return `${trim(days)} ${days < 1.05 ? "day" : "days"}`;

  const years = days / 365.25;
  if (years < 1.05) return "1 year";
  if (years < 1e3) return `${trim(years)} years`;
  if (years < 1e6) return `${formatInt(years / 1e3)}k years`;
  if (years < 1e9) return `${formatInt(years / 1e6)}M years`;
  if (years < 1e12) return `${formatInt(years / 1e9)}B years`;
  return `${years.toExponential(1)} years`;
}
