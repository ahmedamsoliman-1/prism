"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import {
  RSA_PRIMES,
  rsaKey,
  resolveKeyParams,
  totient,
  validExponents,
  type RsaKeyPair,
} from "@/lib/math/rsa";
import {
  defaultValues,
  parseParams,
  type ParamSource,
  type ParamValues,
} from "@/lib/url-state";
import { RSA_SPECS } from "./params";

export type RsaValues = ParamValues<typeof RSA_SPECS>;
export type RsaParamKey = keyof RsaValues;

export interface RsaState extends RsaValues {
  /** Set any URL-bound value. */
  set: <K extends RsaParamKey>(key: K, value: RsaValues[K]) => void;
  /** Pick a prime, repairing the pair and the exponent if needed. */
  setPrime: (slot: "p" | "q", value: number) => void;
  /** Pick an exponent; ignored when it is not coprime with φ(n). */
  setExponent: (value: number) => void;
  randomize: () => void;
  reset: () => void;
}

export type RsaStore = StoreApi<RsaState>;

function firstOtherPrime(exclude: number): number {
  return RSA_PRIMES.find((prime) => prime !== exclude) ?? 17;
}

function nextValidExponent(phi: number, current: number): number {
  const valid = validExponents(phi);
  if (valid.includes(current)) return current;
  if (valid.includes(17)) return 17;
  return valid[0] ?? 3;
}

export function createRsaStore(initial?: Partial<RsaValues>): RsaStore {
  const defaults = defaultValues(RSA_SPECS);
  return createStore<RsaState>()((set, get) => ({
    ...defaults,
    ...initial,
    set: (key, value) => {
      set({ [key]: value } as Partial<RsaState>);
    },
    setPrime: (slot, value) => {
      const state = get();
      let p = state.p;
      let q = state.q;

      if (slot === "p") {
        p = value;
        if (q === p) q = firstOtherPrime(p);
      } else {
        q = value;
        if (p === q) p = firstOtherPrime(q);
      }

      const phi = totient(p, q);
      set({ p, q, e: nextValidExponent(phi, state.e) });
    },
    setExponent: (value) => {
      const state = get();
      const phi = totient(state.p, state.q);
      if (validExponents(phi).includes(value)) {
        set({ e: value });
      }
    },
    randomize: () => {
      const pIndex = Math.floor(Math.random() * RSA_PRIMES.length);
      let qIndex = Math.floor(Math.random() * RSA_PRIMES.length);
      if (qIndex === pIndex) {
        qIndex = (qIndex + 1) % RSA_PRIMES.length;
      }
      const p = RSA_PRIMES[pIndex] ?? 61;
      const q = RSA_PRIMES[qIndex] ?? 53;
      const valid = validExponents(totient(p, q));
      set({
        p,
        q,
        e: valid.includes(17) ? 17 : (valid[0] ?? 3),
      });
    },
    reset: () => {
      set(defaults);
    },
  }));
}

/** Build a store from a URL scene, repairing invalid key numbers. */
export function rsaStoreFromScene(source: ParamSource): RsaStore {
  const values = parseParams(RSA_SPECS, source);
  const { p, q, e } = resolveKeyParams(values.p, values.q, values.e);
  return createRsaStore({ ...values, p, q, e });
}

const RsaStoreContext = createContext<RsaStore | null>(null);

export function RsaStoreProvider({
  store,
  children,
}: {
  store: RsaStore;
  children: ReactNode;
}) {
  return (
    <RsaStoreContext.Provider value={store}>
      {children}
    </RsaStoreContext.Provider>
  );
}

export function useRsaStore<T>(selector: (state: RsaState) => T): T {
  const store = useContext(RsaStoreContext);
  if (!store) {
    throw new Error("useRsaStore must be used inside <RsaStoreProvider>");
  }
  return useStore(store, selector);
}

/** The current key pair, always valid. */
export function useRsaKey(): RsaKeyPair {
  const p = useRsaStore((state) => state.p);
  const q = useRsaStore((state) => state.q);
  const e = useRsaStore((state) => state.e);
  return rsaKey(p, q, e);
}
