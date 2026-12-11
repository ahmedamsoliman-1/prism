"use client";

import { createSceneStore } from "@/lib/scene-store";
import { CONSISTENT_SPECS } from "./params";

export const {
  Provider: ConsistentStoreProvider,
  useScene: useConsistent,
  UrlSync: ConsistentUrlSync,
  fromScene: consistentStoreFromScene,
} = createSceneStore(CONSISTENT_SPECS);
