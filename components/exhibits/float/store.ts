"use client";

import { createSceneStore } from "@/lib/scene-store";
import { FLOAT_SPECS } from "./params";

export const {
  Provider: FloatStoreProvider,
  useScene: useFloat,
  UrlSync: FloatUrlSync,
  fromScene: floatStoreFromScene,
} = createSceneStore(FLOAT_SPECS);
