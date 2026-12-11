"use client";

import { createSceneStore } from "@/lib/scene-store";
import { DERIVATIVE_SPECS } from "./params";

export const {
  Provider: DerivativeStoreProvider,
  useScene: useDerivative,
  UrlSync: DerivativeUrlSync,
  fromScene: derivativeStoreFromScene,
} = createSceneStore(DERIVATIVE_SPECS);
