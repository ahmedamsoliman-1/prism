"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  createStore,
  useStore,
  type StoreApi,
} from "zustand";
import { clampByte } from "@/lib/math/color";
import {
  defaultValues,
  parseParams,
  type ParamValues,
} from "@/lib/url-state";
import { RGB_SPECS } from "./params";

export type RgbValues = ParamValues<typeof RGB_SPECS>;
export type RgbKey = keyof RgbValues;

const CHANNEL_KEYS = ["r", "g", "b"] as const;

export interface RgbStoreState extends RgbValues {
  /** Set any URL-bound value. Sliders, toggles, steps all go through here. */
  set: <K extends RgbKey>(key: K, value: RgbValues[K]) => void;
  /** Replace one channel of the shared colour. */
  setChannel: (channel: 0 | 1 | 2, value: number) => void;
  setColor: (color: { r: number; g: number; b: number }) => void;
  randomize: () => void;
  reset: () => void;
}

export type RgbStore = StoreApi<RgbStoreState>;

function randomByte(): number {
  return Math.floor(Math.random() * 256);
}

export function createRgbStore(initial?: Partial<RgbValues>): RgbStore {
  const defaults = defaultValues(RGB_SPECS);
  return createStore<RgbStoreState>()((set) => ({
    ...defaults,
    ...initial,
    set: (key, value) => {
      set({ [key]: value } as Partial<RgbStoreState>);
    },
    setChannel: (channel, value) => {
      const key = CHANNEL_KEYS[channel] ?? "r";
      set({ [key]: clampByte(value) } as Partial<RgbStoreState>);
    },
    setColor: (color) => {
      set({
        r: clampByte(color.r),
        g: clampByte(color.g),
        b: clampByte(color.b),
      });
    },
    randomize: () => {
      set({ r: randomByte(), g: randomByte(), b: randomByte() });
    },
    reset: () => {
      set(defaults);
    },
  }));
}

const RgbStoreContext = createContext<RgbStore | null>(null);

export function RgbStoreProvider({
  store,
  children,
}: {
  store: RgbStore;
  children: ReactNode;
}) {
  return (
    <RgbStoreContext.Provider value={store}>
      {children}
    </RgbStoreContext.Provider>
  );
}

export function useRgbStore<T>(selector: (state: RgbStoreState) => T): T {
  const store = useContext(RgbStoreContext);
  if (!store) {
    throw new Error("useRgbStore must be used inside <RgbStoreProvider>");
  }
  return useStore(store, selector);
}

/** Build a store from a server-parsed scene. Shared by the page. */
export function rgbStoreFromScene(
  scene: Record<string, string | string[] | undefined>,
): RgbStore {
  return createRgbStore(parseParams(RGB_SPECS, scene));
}
