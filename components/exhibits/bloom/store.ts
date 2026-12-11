"use client";

import { createSceneStore } from "@/lib/scene-store";
import { BLOOM_SPECS } from "./params";

export const {
  Provider: BloomStoreProvider,
  useScene: useBloom,
  UrlSync: BloomUrlSync,
  fromScene: bloomStoreFromScene,
} = createSceneStore(BLOOM_SPECS);
