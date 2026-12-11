"use client";

import { createSceneStore } from "@/lib/scene-store";
import { HAMMING_SPECS } from "./params";

export const {
  Provider: HammingStoreProvider,
  useScene: useHamming,
  UrlSync: HammingUrlSync,
  fromScene: hammingStoreFromScene,
} = createSceneStore(HAMMING_SPECS);
