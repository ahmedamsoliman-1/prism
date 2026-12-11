"use client";

import { useRef } from "react";
import { ChapterHeader } from "@/components/layout/ChapterHeader";
import { ColdOpen } from "./ColdOpen";
import { Exit } from "./Exit";
import { HowItFails } from "./HowItFails";
import { Intuition } from "./Intuition";
import { MathBeat } from "./MathBeat";
import { Mechanism } from "./Mechanism";
import { Perception } from "./Perception";
import { RealUse } from "./RealUse";
import { Reveal } from "./Reveal";
import { RgbUrlSync } from "./RgbUrlSync";
import { Sandbox } from "./Sandbox";
import { rgbStoreFromScene, RgbStoreProvider, type RgbStore } from "./store";

const BEAT_LINKS = [
  ["cold-open", "Cold open"],
  ["intuition", "Intuition"],
  ["mechanism", "Mechanism"],
  ["math", "The math"],
  ["reveal", "The reveal"],
  ["how-it-fails", "How it fails"],
  ["perception", "Perception"],
  ["real-use", "Real use"],
  ["sandbox", "Sandbox"],
  ["exit", "Exit"],
] as const;

function BeatNav() {
  return (
    <nav aria-label="Chapter beats" className="flex flex-wrap gap-x-5 gap-y-2">
      {BEAT_LINKS.map(([id, label], index) => (
        <a
          key={id}
          href={`#${id}`}
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors duration-150 hover:text-muted"
        >
          {String(index + 1).padStart(2, "0")} {label}
        </a>
      ))}
    </nav>
  );
}

export function RgbExhibit({
  scene,
}: {
  scene: Record<string, string | string[] | undefined>;
}) {
  const storeRef = useRef<RgbStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = rgbStoreFromScene(scene);
  }

  return (
    <RgbStoreProvider store={storeRef.current}>
      <RgbUrlSync />
      <article className="pb-28">
        <ChapterHeader
          index="01"
          kicker="RGB"
          title="The Spectrum"
          lead="A colour code looks like a magic string. It is three numbers and a curve — and both are worth seeing with your hands."
          meta={<BeatNav />}
        />
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Perception />
        <RealUse />
        <Sandbox />
        <Exit />
      </article>
    </RgbStoreProvider>
  );
}
