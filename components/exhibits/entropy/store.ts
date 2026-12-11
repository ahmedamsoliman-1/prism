"use client";

import { createSceneStore } from "@/lib/scene-store";
import { ENTROPY_SPECS } from "./params";

export const {
  Provider: EntropyStoreProvider,
  useScene: useEntropy,
  UrlSync: EntropyUrlSync,
  fromScene: entropyStoreFromScene,
} = createSceneStore(ENTROPY_SPECS);
