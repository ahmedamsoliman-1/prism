/**
 * Time-zone formatting through the platform's IANA database. Pure functions,
 * no React.
 *
 * The important lesson is not the arithmetic; it is that the offset is data.
 * `Intl` is the runtime's copy of the IANA rules. It changes when governments
 * change their minds, so offsets are never safe to hard-code.
 */

export interface Zone {
  id: string;
  label: string;
  region: string;
}

export const ZONES: readonly Zone[] = [
  { id: "UTC", label: "UTC", region: "Coordinated Universal Time" },
  { id: "Europe/London", label: "London", region: "United Kingdom" },
  { id: "America/New_York", label: "New York", region: "United States" },
  { id: "Asia/Kolkata", label: "Kolkata", region: "India" },
  { id: "Asia/Kathmandu", label: "Kathmandu", region: "Nepal" },
  { id: "Asia/Tokyo", label: "Tokyo", region: "Japan" },
  { id: "Australia/Sydney", label: "Sydney", region: "Australia" },
] as const;

function parts(date: Date, zoneId: string): Intl.DateTimeFormatPart[] {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "longOffset",
  }).formatToParts(date);
}

/** "GMT+05:30", or "GMT" for UTC. */
export function offsetLabel(date: Date, zoneId: string): string {
  return (
    parts(date, zoneId).find((part) => part.type === "timeZoneName")?.value ??
    "GMT"
  );
}

/** Offset from UTC in minutes; +330 for Kolkata. */
export function offsetMinutes(date: Date, zoneId: string): number {
  const label = offsetLabel(date, zoneId);
  const match = /^GMT([+-])(\d{1,2})(?::(\d{2}))?$/.exec(label);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  return sign * (hours * 60 + minutes);
}

/** "+05:30", "−04:00", "UTC". */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return "UTC";
  const sign = minutes < 0 ? "−" : "+";
  const total = Math.abs(Math.trunc(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return `${sign}${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

/** "14:05" in the given zone. */
export function formatClock(date: Date, zoneId: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: zoneId,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).format(date);
}

/** "2026-01-01" in the given zone. */
export function localDateKey(date: Date, zoneId: string): string {
  const pieces = parts(date, zoneId);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    pieces.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** The same instant can be a different calendar day. */
export function dateDiffers(date: Date, a: string, b: string): boolean {
  return localDateKey(date, a) !== localDateKey(date, b);
}

/** Add minutes without relying on local time. */
export function shiftMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

/** The change in offset between two instants, e.g. DST. */
export function offsetChange(
  zoneId: string,
  before: Date,
  after: Date,
): number {
  return offsetMinutes(after, zoneId) - offsetMinutes(before, zoneId);
}

/** A UTC instant from a day-of-year and hour, for the exhibit's scrubber. */
export function instantFromDay(dayOfYear: number, hour: number): Date {
  const day = Math.max(0, Math.min(364, Math.trunc(dayOfYear)));
  const h = Math.max(0, Math.min(23, Math.trunc(hour)));
  return new Date(Date.UTC(2026, 0, 1 + day, h, 0, 0));
}

/** "Jan 15" from a day of year. */
export function dayLabel(dayOfYear: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(instantFromDay(dayOfYear, 12));
}
