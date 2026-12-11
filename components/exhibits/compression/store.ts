"use client";

import { createSceneStore } from "@/lib/scene-store";
import { COMPRESSION_SPECS } from "./params";

export const {
  Provider: CompressionStoreProvider,
  useScene: useCompression,
  UrlSync: CompressionUrlSync,
  fromScene: compressionStoreFromScene,
} = createSceneStore(COMPRESSION_SPECS);
