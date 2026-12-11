"use client";

import { createSceneStore } from "@/lib/scene-store";
import { TWOS_SPECS } from "./params";

export const {
  Provider: TwosStoreProvider,
  useScene: useTwos,
  UrlSync: TwosUrlSync,
  fromScene: twosStoreFromScene,
} = createSceneStore(TWOS_SPECS);
