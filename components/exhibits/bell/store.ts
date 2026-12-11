"use client";

import { createSceneStore } from "@/lib/scene-store";
import { BELL_SPECS } from "./params";

export const {
  Provider: BellStoreProvider,
  useScene: useBell,
  UrlSync: BellUrlSync,
  fromScene: bellStoreFromScene,
} = createSceneStore(BELL_SPECS);
