"use client";

import { Beat, P, Panel } from "@/components/exhibits/blocks";
import { decryptCipher, encryptMessage } from "@/lib/math/rsa";
import { formatInt } from "@/lib/utils";
import { KeyControls } from "./KeyControls";
import { useRsaKey, useRsaStore } from "./store";

function charFor(code: number): string {
  return code >= 32 && code <= 126 ? String.fromCharCode(code) : "·";
}

function Cell({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="bg-bg p-3.5">
      <dt className="mono-label">{label}</dt>
      <dd className="mt-1 font-mono text-lg tabular-nums text-ink">{value}</dd>
      {note ? (
        <span className="mt-0.5 block font-mono text-[10px] text-faint">
          {note}
        </span>
      ) : null}
    </div>
  );
}

export function Sandbox() {
  const msg = useRsaStore((state) => state.msg);
  const set = useRsaStore((state) => state.set);
  const randomize = useRsaStore((state) => state.randomize);
  const reset = useRsaStore((state) => state.reset);
  const key = useRsaKey();

  const cipher = encryptMessage(msg, key);
  const decrypted = decryptCipher(cipher, key);

  const setMessage = (raw: string) => {
    const character = Array.from(raw)[0];
    if (!character) return;
    const code = character.codePointAt(0) ?? 0;
    if (code >= 32 && code <= 126) set("msg", code);
  };

  return (
    <Beat id="sandbox" n="08" name="Sandbox" title="Free play.">
      <P>
        Nothing told, everything available. Reset when lost — then break it
        again.
      </P>

      <Panel className="flex flex-col gap-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <KeyControls />
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={randomize}
            >
              Random key
            </button>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-3">
            <span className="mono-label">message</span>
            <input
              className="kit-hex-input text-center"
              style={{ width: "4rem" }}
              value={charFor(msg)}
              onChange={(event) => setMessage(event.target.value)}
              aria-label="Message character"
              maxLength={2}
              spellCheck={false}
            />
          </label>
          <span className="font-mono text-[11px] text-faint">
            code {msg} · c = {msg}^{key.e} mod {key.n} = {cipher}
          </span>
        </div>

        <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          <Cell label="n" value={formatInt(key.n)} note="public modulus" />
          <Cell label="φ(n)" value={formatInt(key.phi)} note="totient" />
          <Cell label="e" value={String(key.e)} note="public exponent" />
          <Cell label="d" value={formatInt(key.d)} note="private exponent" />
          <Cell label="c" value={formatInt(cipher)} note="ciphertext" />
          <Cell
            label="m′"
            value={`${decrypted} · ${charFor(decrypted)}`}
            note="decrypted"
          />
        </dl>
      </Panel>
    </Beat>
  );
}
