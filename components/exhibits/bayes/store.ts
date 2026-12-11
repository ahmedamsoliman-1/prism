"use client";

import { createSceneStore } from "@/lib/scene-store";
import { BAYES_SPECS } from "./params";

export const {
  Provider: BayesStoreProvider,
  useScene: useBayes,
  UrlSync: BayesUrlSync,
  fromScene: bayesStoreFromScene,
} = createSceneStore(BAYES_SPECS);
