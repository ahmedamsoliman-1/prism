"use client";

import { createSceneStore } from "@/lib/scene-store";
import { RANDOM_SPECS } from "./params";

export const {
  Provider: RandomStoreProvider,
  useScene: useRandom,
  UrlSync: RandomUrlSync,
  fromScene: randomStoreFromScene,
} = createSceneStore(RANDOM_SPECS);
