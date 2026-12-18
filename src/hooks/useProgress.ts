import { useCallback, useEffect, useState } from "react";
import type { ProgressState } from "../lib/codec";
import { loadProgress, saveProgress } from "../lib/storage";

export function useProgress() {
  const [state, setState] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  const setTier = useCallback((slug: string, tier: number | null) => {
    setState((prev) => {
      const droidex = { ...prev.droidex };
      if (tier === null) delete droidex[slug];
      else droidex[slug] = tier;
      return { ...prev, droidex };
    });
  }, []);

  const toggleDex = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      dexOwned: prev.dexOwned.includes(slug) ? prev.dexOwned.filter((owned) => owned !== slug) : [...prev.dexOwned, slug],
    }));
  }, []);

  const setDexOwned = useCallback((next: string[] | ((prev: string[]) => string[])) => {
    setState((prev) => ({
      ...prev,
      dexOwned: typeof next === "function" ? next(prev.dexOwned) : next,
    }));
  }, []);

  const setCount = useCallback((slug: string, count: number) => {
    setState((prev) => {
      const inventory = { ...prev.inventory };
      if (count <= 0) delete inventory[slug];
      else inventory[slug] = count;
      return { ...prev, inventory };
    });
  }, []);

  const clearInventory = useCallback(() => {
    setState((prev) => ({ ...prev, inventory: {} }));
  }, []);

  const replaceAll = useCallback((next: ProgressState) => {
    setState(next);
  }, []);

  return { ...state, setTier, toggleDex, setDexOwned, setCount, clearInventory, replaceAll };
}

export type ProgressController = ReturnType<typeof useProgress>;
