"use client";

import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Clock } from "@/components/kit/Clock";
import { Segmented } from "@/components/kit/Segmented";
import { StepThrough } from "@/components/kit/StepThrough";
import { decryptCipher, encryptMessage } from "@/lib/math/rsa";
import { useRsaKey, useRsaStore } from "./store";

const STEP_LABELS = ["Plaintext", "Ciphertext", "Decrypted"];

function charFor(code: number): string {
  return code >= 32 && code <= 126 ? String.fromCharCode(code) : "·";
}

function Readout({
  label,
  value,
  active,
  danger,
}: {
  label: string;
  value: string;
  active: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className="bg-bg p-3"
      style={
        active
          ? { boxShadow: "inset 0 0 0 1px rgba(34,211,238,0.4)" }
          : undefined
      }
    >
      <span className="mono-label">{label}</span>
      <span
        className="mt-1 block font-mono text-sm tabular-nums"
        style={{ color: danger ? "var(--rgb-r)" : "var(--text)" }}
      >
        {value}
      </span>
    </div>
  );
}

export function Walk() {
  const msg = useRsaStore((state) => state.msg);
  const step = useRsaStore((state) => state.step);
  const wrong = useRsaStore((state) => state.wrong);
  const set = useRsaStore((state) => state.set);
  const key = useRsaKey();

  const cipher = encryptMessage(msg, key);
  const wrongExponent = key.d + 2;
  const decrypted = decryptCipher(
    cipher,
    key,
    wrong ? wrongExponent : key.d,
  );

  const positions = [msg, cipher, decrypted];
  const value = positions[step] ?? msg;
  const trail = positions.slice(0, step);

  const setMessage = (raw: string) => {
    const character = Array.from(raw)[0];
    if (!character) return;
    const code = character.codePointAt(0) ?? 0;
    if (code >= 32 && code <= 126) set("msg", code);
  };

  return (
    <Beat
      id="walk"
      n="04"
      name="Mechanism II"
      title="The walk: up to the ciphertext, and back."
    >
      <P>
        Your message is one number. Raise it to <Num>e</Num> and wrap around
        the clock: that is the ciphertext. Raise that to <Num>d</Num> and you
        land back on the character.
      </P>

      <Panel className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="mx-auto w-full max-w-[430px]">
          <Clock
            modulus={key.n}
            value={value}
            trail={trail}
            animateSpin
            markers={[
              { value: msg, label: `m ${charFor(msg)}`, color: "#22d3ee" },
              { value: cipher, label: "c", color: "#a78bfa" },
            ]}
            ariaLabel={`The clock of size ${key.n}, with the dot at ${value}.`}
            description={`Plaintext ${msg} sits at position ${msg}; ciphertext ${cipher} sits at ${cipher}; decrypting with ${
              wrong ? "the wrong exponent" : "the private exponent"
            } lands at ${decrypted}.`}
          />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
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

            <Segmented
              label="Private key"
              value={wrong ? "wrong" : "right"}
              options={[
                { value: "right", label: "Right key" },
                { value: "wrong", label: "Wrong key" },
              ]}
              onChange={(next) => set("wrong", next === "wrong")}
            />
          </div>

          <StepThrough
            count={3}
            index={step}
            onChange={(next) => set("step", next)}
            label="Encryption steps"
            describeStep={(index) => STEP_LABELS[index] ?? "Step"}
            autoMs={1500}
          />

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
            <Readout
              label="m"
              value={`${msg} · ${charFor(msg)}`}
              active={step === 0}
            />
            <Readout
              label="c = m^e"
              value={String(cipher)}
              active={step === 1}
            />
            <Readout
              label={wrong ? "m′ (wrong d)" : "m′ = c^d"}
              value={`${decrypted} · ${charFor(decrypted)}`}
              active={step === 2}
              danger={wrong && decrypted !== msg}
            />
          </div>

          <div className="font-mono text-[11px] leading-5 text-faint">
            {wrong
              ? `decrypting with d = ${wrongExponent} instead of ${key.d}`
              : `decrypting with the real d = ${key.d}`}
            {" · "}
            {msg}^{key.e} mod {key.n} = {cipher}
          </div>
        </div>
      </Panel>

      <Note>
        Public <Num>e</Num>; private <Num>d</Num>. They undo each other because{" "}
        <Num>e·d ≡ 1 (mod φ(n))</Num> — and only <Num>d</Num> is kept secret.
      </Note>
    </Beat>
  );
}
