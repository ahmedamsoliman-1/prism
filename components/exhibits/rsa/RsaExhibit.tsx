"use client";

import { useRef } from "react";
import { ChapterHeader } from "@/components/layout/ChapterHeader";
import { ColdOpen } from "./ColdOpen";
import { Exit } from "./Exit";
import { HowItFails } from "./HowItFails";
import { Intuition } from "./Intuition";
import { MathBeat } from "./MathBeat";
import { Mechanism } from "./Mechanism";
import { Reveal } from "./Reveal";
import { RsaUrlSync } from "./RsaUrlSync";
import { Sandbox } from "./Sandbox";
import {
  RsaStoreProvider,
  rsaStoreFromScene,
  type RsaStore,
} from "./store";
import { Walk } from "./Walk";

const BEAT_LINKS = [
  ["cold-open", "Cold open"],
  ["intuition", "Intuition"],
  ["mechanism", "Mechanism"],
  ["walk", "The walk"],
  ["math", "The math"],
  ["reveal", "The reveal"],
  ["how-it-fails", "How it fails"],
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

export function RsaExhibit({
  scene,
}: {
  scene: Record<string, string | string[] | undefined>;
}) {
  const storeRef = useRef<RsaStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = rsaStoreFromScene(scene);
  }

  return (
    <RsaStoreProvider store={storeRef.current}>
      <RsaUrlSync />
      <article className="pb-28">
        <ChapterHeader
          index="02"
          kicker="RSA"
          title="The Lock"
          lead="The padlock in your browser bar is a multiplication problem. This is the clock it runs on, and the one-way street that makes it hold."
          meta={<BeatNav />}
        />
        <ColdOpen />
        <Intuition />
        <Mechanism />
        <Walk />
        <MathBeat />
        <Reveal />
        <HowItFails />
        <Sandbox />
        <Exit />
      </article>
    </RsaStoreProvider>
  );
}
