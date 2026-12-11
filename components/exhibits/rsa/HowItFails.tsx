"use client";

import { useState } from "react";
import { Beat, Note, P, Panel } from "@/components/exhibits/blocks";
import { encryptMessage, factorModulus } from "@/lib/math/rsa";
import { formatInt } from "@/lib/utils";
import { useRsaKey, useRsaStore } from "./store";

function Failure({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-bg p-4">
      <span className="font-mono text-[11px] text-faint">{n}</span>
      <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">
        {title}
      </h3>
      <div className="text-sm leading-6 text-muted">{children}</div>
    </div>
  );
}

export function HowItFails() {
  const msg = useRsaStore((state) => state.msg);
  const key = useRsaKey();
  const [broken, setBroken] = useState<{
    ms: number;
    factor: number;
    cofactor: number;
  } | null>(null);

  const cipher = encryptMessage(msg, key);
  const again = encryptMessage(msg, key);
  const digits = String(key.n).length;

  const breakKey = () => {
    const start = performance.now();
    const result = factorModulus(key);
    const ms = performance.now() - start;
    if (result) {
      setBroken({ ms, factor: result.factor, cofactor: result.cofactor });
    }
  };

  return (
    <Beat
      id="how-it-fails"
      n="07"
      name="How it fails"
      title="Textbook RSA is a demo, not a protocol."
    >
      <P>Three ways this version would lose your data in production.</P>

      <Panel className="grid gap-4 sm:grid-cols-3">
        <Failure n="01" title="It's deterministic">
          The same message always encrypts to the same number. Say the same
          thing twice and an eavesdropper learns it.
          <div className="mt-3 font-mono text-[11px] leading-5 text-faint">
            m={msg} → c={cipher}
            <br />
            again → {again}
          </div>
        </Failure>

        <Failure n="02" title="No padding">
          Real RSA wraps the message in randomised OAEP padding before
          encrypting. Without it, structure and repetition leak through.
        </Failure>

        <Failure n="03" title="Toy keys">
          This key is {digits} digits — a browser factors it by trial division
          before the button finishes moving.
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              className="btn btn-ghost self-start"
              onClick={breakKey}
            >
              Break my key
            </button>
            <div
              aria-live="polite"
              className="min-h-5 font-mono text-[11px] leading-5 text-faint"
            >
              {broken
                ? `factored ${formatInt(key.n)} = ${broken.factor} × ${broken.cofactor} in ${broken.ms.toFixed(2)} ms`
                : ""}
            </div>
          </div>
        </Failure>
      </Panel>

      <Note variant="never">
        Never ship textbook RSA. Use a vetted library with OAEP padding — or a
        modern scheme entirely.
      </Note>
    </Beat>
  );
}
