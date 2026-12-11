"use client";

import { createSceneStore } from "@/lib/scene-store";
import { MATRIX_SPECS } from "./params";

export const {
  Provider: MatrixStoreProvider,
  useScene: useMatrix,
  UrlSync: MatrixUrlSync,
  fromScene: matrixStoreFromScene,
} = createSceneStore(MATRIX_SPECS);
