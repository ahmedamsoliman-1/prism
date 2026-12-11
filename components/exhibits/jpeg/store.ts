"use client";

import { createSceneStore } from "@/lib/scene-store";
import { JPEG_SPECS } from "./params";

export const {
  Provider: JpegStoreProvider,
  useScene: useJpeg,
  UrlSync: JpegUrlSync,
  fromScene: jpegStoreFromScene,
} = createSceneStore(JPEG_SPECS);
