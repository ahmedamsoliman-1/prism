"use client";

import { RSA_PRIMES, totient, validExponents } from "@/lib/math/rsa";
import { useRsaStore } from "./store";

/** p, q and a valid e. Used by the mechanism beat and the sandbox. */
export function KeyControls() {
  const p = useRsaStore((state) => state.p);
  const q = useRsaStore((state) => state.q);
  const e = useRsaStore((state) => state.e);
  const setPrime = useRsaStore((state) => state.setPrime);
  const setExponent = useRsaStore((state) => state.setExponent);

  const valid = validExponents(totient(p, q));

  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-4">
      <label className="flex flex-col gap-2">
        <span className="mono-label">prime p</span>
        <select
          className="kit-select"
          value={p}
          onChange={(event) => setPrime("p", Number(event.target.value))}
        >
          {RSA_PRIMES.map((prime) => (
            <option key={prime} value={prime}>
              {prime}
            </option>
          ))}
        </select>
      </label>

      <span aria-hidden="true" className="pb-3 font-mono text-sm text-faint">
        ×
      </span>

      <label className="flex flex-col gap-2">
        <span className="mono-label">prime q</span>
        <select
          className="kit-select"
          value={q}
          onChange={(event) => setPrime("q", Number(event.target.value))}
        >
          {RSA_PRIMES.filter((prime) => prime !== p).map((prime) => (
            <option key={prime} value={prime}>
              {prime}
            </option>
          ))}
        </select>
      </label>

      <span aria-hidden="true" className="pb-3 font-mono text-sm text-faint">
        ·
      </span>

      <label className="flex flex-col gap-2">
        <span className="mono-label">exponent e</span>
        <select
          className="kit-select"
          value={e}
          onChange={(event) => setExponent(Number(event.target.value))}
        >
          {valid.map((candidate) => (
            <option key={candidate} value={candidate}>
              {candidate}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
