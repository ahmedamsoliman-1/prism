"use client";

import { Beat, Note, Num, P, Panel } from "@/components/exhibits/blocks";
import { Clock } from "@/components/kit/Clock";
import { Slider } from "@/components/kit/Slider";
import { mod } from "@/lib/math/mod";
import { useRsaStore } from "./store";

const SIZE = 12;

export function Intuition() {
  const a = useRsaStore((state) => state.a);
  const k = useRsaStore((state) => state.k);
  const set = useRsaStore((state) => state.set);

  const positions = Array.from({ length: k + 1 }, (_, index) =>
    mod(a * index, SIZE),
  );
  const final = positions[k] ?? 0;
  const trail = positions.slice(0, k);

  return (
    <Beat
      id="intuition"
      n="02"
      name="Intuition"
      title="Clock arithmetic isn't strange. You already use it."
    >
      <P>
        A clock has no thirteen. Multiply past twelve and you wrap around.
        Here <Num>{a} × {k}</Num> isn&rsquo;t <Num>{a * k}</Num> — it&rsquo;s{" "}
        <Num>{final}</Num>.
      </P>

      <Panel className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div className="mx-auto w-full max-w-[430px]">
          <Clock
            modulus={SIZE}
            value={final}
            trail={trail}
            labelTicks
            animateSpin
            onPick={(value) => set("a", value)}
            markers={[
              { value: 0, label: "0", color: "rgba(255,255,255,0.45)" },
              { value: final, label: String(final), color: "#a78bfa" },
            ]}
            ariaLabel={`A twelve-hour clock showing ${a} times ${k} modulo 12 equals ${final}.`}
            description={`Start at 0 and take ${k} steps of ${a} around a twelve-hour clock. The trail ends at ${final}. Drag the ring to move the start.`}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Slider
            label="Start on"
            value={a}
            min={0}
            max={11}
            onChange={(value) => set("a", value)}
          />
          <Slider
            label="Multiply by"
            value={k}
            min={2}
            max={11}
            onChange={(value) => set("k", value)}
          />

          <div className="flex flex-col gap-1.5">
            <span className="mono-label">the arithmetic</span>
            <span className="font-mono text-sm leading-6 text-ink">
              {a} × {k} = {a * k} ≡ {final}{" "}
              <span className="text-faint">(mod 12)</span>
            </span>
            <span className="font-mono text-[11px] text-faint">
              drag the ring to move the start
            </span>
          </div>
        </div>
      </Panel>

      <Note>
        Nothing about <Num>12</Num> is special. RSA runs on the same idea with
        a clock whose circumference is <Num>n</Num> — a number with hundreds of
        digits.
      </Note>
    </Beat>
  );
}
