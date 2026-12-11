"use client";

import { createSceneStore } from "@/lib/scene-store";
import { UTF8_SPECS } from "./params";

export const {
  Provider: Utf8StoreProvider,
  useScene: useUtf8,
  UrlSync: Utf8UrlSync,
  fromScene: utf8StoreFromScene,
} = createSceneStore(UTF8_SPECS);
