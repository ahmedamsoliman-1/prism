"use client";

import { createSceneStore } from "@/lib/scene-store";
import { HASH_SPECS } from "./params";

export const {
  Provider: HashStoreProvider,
  useScene: useHash,
  UrlSync: HashUrlSync,
  fromScene: hashStoreFromScene,
} = createSceneStore(HASH_SPECS);
