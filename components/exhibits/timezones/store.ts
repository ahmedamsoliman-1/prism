"use client";

import { createSceneStore } from "@/lib/scene-store";
import { TIMEZONE_SPECS } from "./params";

export const {
  Provider: TimezoneStoreProvider,
  useScene: useTimezone,
  UrlSync: TimezoneUrlSync,
  fromScene: timezoneStoreFromScene,
} = createSceneStore(TIMEZONE_SPECS);
