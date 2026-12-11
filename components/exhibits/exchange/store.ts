"use client";

import { createSceneStore } from "@/lib/scene-store";
import { EXCHANGE_SPECS } from "./params";

export const {
  Provider: ExchangeStoreProvider,
  useScene: useExchange,
  UrlSync: ExchangeUrlSync,
  fromScene: exchangeStoreFromScene,
} = createSceneStore(EXCHANGE_SPECS);
