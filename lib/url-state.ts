/**
 * Query-string ⇄ state. The address bar is the state store: every control
 * writes to it, so any configuration is a shareable link.
 *
 * The functions here are pure and tested. The client-only glue that actually
 * writes history lives in lib/use-url-sync.ts.
 */

import { clamp } from "@/lib/math/color";

export type ParamSpec =
  | { kind: "int"; default: number; min: number; max: number }
  | { kind: "enum"; default: string; values: readonly string[] }
  | { kind: "bool"; default: boolean }
  | { kind: "string"; default: string; pattern?: RegExp };

export type ParamSpecs = Record<string, ParamSpec>;

export type ParamValue = number | string | boolean;

export type ParamValues<S extends ParamSpecs> = {
  [K in keyof S]: S[K] extends { kind: "int" }
    ? number
    : S[K] extends { kind: "enum" | "string" }
      ? string
      : boolean;
};

/** Anything Next.js can hand a page, plus the browser's own search params. */
export type ParamSource =
  | string
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function toSearchParams(source: ParamSource): URLSearchParams {
  if (typeof source === "string") {
    return new URLSearchParams(source.replace(/^\?/, ""));
  }
  if (source instanceof URLSearchParams) {
    return source;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === "string") {
      params.set(key, value);
    } else if (Array.isArray(value)) {
      const first = value[0];
      if (first !== undefined) params.set(key, first);
    }
  }
  return params;
}

function parseOne(spec: ParamSpec, raw: string | null): ParamValue {
  switch (spec.kind) {
    case "int": {
      // An explicitly empty value (?r=) means "no opinion", not zero.
      if (raw === null || raw.trim() === "") return spec.default;
      const value = Number(raw);
      if (!Number.isFinite(value)) return spec.default;
      return Math.round(clamp(value, spec.min, spec.max));
    }
    case "enum":
      return raw !== null && spec.values.includes(raw) ? raw : spec.default;
    case "bool":
      if (raw === "1" || raw === "true") return true;
      if (raw === "0" || raw === "false") return false;
      return spec.default;
    case "string":
      if (raw === null) return spec.default;
      if (spec.pattern && !spec.pattern.test(raw)) return spec.default;
      return raw;
  }
}

/** Every parameter at its default. */
export function defaultValues<S extends ParamSpecs>(
  specs: S,
): ParamValues<S> {
  const values: Record<string, ParamValue> = {};
  for (const [key, spec] of Object.entries(specs)) {
    values[key] = spec.default;
  }
  return values as ParamValues<S>;
}

/** Parse a URL, clamping and validating every parameter. Never throws. */
export function parseParams<S extends ParamSpecs>(
  specs: S,
  source: ParamSource,
): ParamValues<S> {
  const params = toSearchParams(source);
  const values: Record<string, ParamValue> = {};
  for (const [key, spec] of Object.entries(specs)) {
    values[key] = parseOne(spec, params.get(key));
  }
  return values as ParamValues<S>;
}

/**
 * Serialize only non-default values, in spec order. A fresh scene produces
 * an empty string — clean URLs by default.
 */
export function serializeParams<S extends ParamSpecs>(
  specs: S,
  values: ParamValues<S>,
): string {
  const parts: string[] = [];
  const record = values as Record<string, ParamValue>;

  for (const [key, spec] of Object.entries(specs)) {
    const value = record[key];
    if (value === undefined) continue;

    if (spec.kind === "bool") {
      if (value !== spec.default) {
        parts.push(`${encodeURIComponent(key)}=${value ? "1" : "0"}`);
      }
      continue;
    }

    if (spec.kind === "int") {
      const clamped = Math.round(
        clamp(Number(value), spec.min, spec.max),
      );
      if (clamped !== spec.default) {
        parts.push(`${encodeURIComponent(key)}=${clamped}`);
      }
      continue;
    }

    if (value !== spec.default) {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
  }

  return parts.join("&");
}

/** `/rgb?r=255&mode=linear` — empty query stays clean. */
export function buildHref<S extends ParamSpecs>(
  pathname: string,
  specs: S,
  values: ParamValues<S>,
): string {
  const query = serializeParams(specs, values);
  return query ? `${pathname}?${query}` : pathname;
}
