"use client";

/**
 * A tiny factory for the one thing every exhibit needs: a URL-bound Zustand
 * store with a provider, a selector hook, and an invisible URL sync.
 *
 * Each exhibit keeps its own params file; everything else is generated here.
 * This is what makes the sixteenth chapter cost a fraction of the first.
 */

import { createContext, useContext, type ReactNode } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { useUrlSync } from "@/lib/use-url-sync";
import {
  defaultValues,
  parseParams,
  type ParamSource,
  type ParamSpecs,
  type ParamValue,
  type ParamValues,
} from "@/lib/url-state";

export interface SceneActions<S extends ParamSpecs> {
  /** Set any URL-bound value. Controls all go through here. */
  set: <K extends keyof ParamValues<S>>(
    key: K,
    value: ParamValues<S>[K],
  ) => void;
  /** Restore every parameter to its default. */
  reset: () => void;
}

export type SceneState<S extends ParamSpecs> = ParamValues<S> &
  SceneActions<S>;

export type SceneStore<S extends ParamSpecs> = StoreApi<SceneState<S>>;

export function createSceneStore<S extends ParamSpecs>(specs: S) {
  const defaults = defaultValues(specs);
  const keys = Object.keys(specs) as Array<keyof ParamValues<S>>;

  function create(initial?: Partial<ParamValues<S>>): SceneStore<S> {
    return createStore<SceneState<S>>()((set) => ({
      ...defaults,
      ...initial,
      set: (key, value) => {
        set({ [key]: value } as Partial<SceneState<S>>);
      },
      reset: () => {
        set({ ...defaults } as Partial<SceneState<S>>);
      },
    }));
  }

  const Context = createContext<SceneStore<S> | null>(null);

  function Provider({
    store,
    children,
  }: {
    store: SceneStore<S>;
    children: ReactNode;
  }) {
    return <Context.Provider value={store}>{children}</Context.Provider>;
  }

  function useScene<T>(selector: (state: SceneState<S>) => T): T {
    const store = useContext(Context);
    if (!store) {
      throw new Error("useScene must be used inside its exhibit provider");
    }
    return useStore(store, selector);
  }

  /** Renders nothing; keeps the address bar in sync with the scene. */
  function UrlSync() {
    const values = useScene(
      useShallow((state) => {
        const picked: Record<string, ParamValue> = {};
        for (const key of keys) {
          picked[String(key)] = state[key] as ParamValue;
        }
        return picked;
      }),
    );

    useUrlSync(specs, values as ParamValues<S>);
    return null;
  }

  function fromScene(source: ParamSource): SceneStore<S> {
    return create(parseParams(specs, source));
  }

  return { create, Provider, useScene, UrlSync, fromScene, specs };
}

/** The source type Next.js hands a page. */
export type SceneSource = Record<string, string | string[] | undefined>;
