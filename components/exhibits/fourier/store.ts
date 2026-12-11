"use client";

import { createSceneStore } from "@/lib/scene-store";
import { FOURIER_SPECS } from "./params";

export const {
  Provider: FourierStoreProvider,
  useScene: useFourier,
  UrlSync: FourierUrlSync,
  fromScene: fourierStoreFromScene,
} = createSceneStore(FOURIER_SPECS);
