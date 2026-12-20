import { useCallback, useEffect, useState } from "react";
import type { ProgressState } from "../lib/codec";
import { nextPlannerMark } from "../lib/plannerMark";
import { loadProgress, saveProgress } from "../lib/storage";
import { applySubmitToDex } from "../lib/submit";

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

  const cycleMark = useCallback((slug: string, reset = false) => {
    setState((prev) => {
      const next = nextPlannerMark(prev.dexOwned.includes(slug), prev.inventory[slug] ?? 0, reset);
      const inventory = { ...prev.inventory };
      if (next.count <= 0) delete inventory[slug];
      else inventory[slug] = next.count;
      const dexOwned = next.inDex
        ? prev.dexOwned.includes(slug)
          ? prev.dexOwned
          : [...prev.dexOwned, slug]
        : prev.dexOwned.filter((owned) => owned !== slug);
      return { ...prev, dexOwned, inventory };
    });
  }, []);

  const resetMarks = useCallback((slugs?: string[]) => {
    setState((prev) => {
      if (!slugs) return { ...prev, dexOwned: [], inventory: {} };
      const drop = new Set(slugs);
      const inventory = { ...prev.inventory };
      for (const slug of drop) delete inventory[slug];
      return {
        ...prev,
        dexOwned: prev.dexOwned.filter((slug) => !drop.has(slug)),
        inventory,
      };
    });
  }, []);

  const submitToDex = useCallback((slug: string) => {
    setState((prev) => {
      const next = applySubmitToDex(prev.dexOwned, prev.inventory, slug);
      return { ...prev, dexOwned: next.dexOwned, inventory: next.inventory };
    });
  }, []);

  const replaceAll = useCallback((next: ProgressState) => {
    setState(next);
  }, []);

  return {
    ...state,
    setTier,
    toggleDex,
    setDexOwned,
    setCount,
    clearInventory,
    cycleMark,
    resetMarks,
    submitToDex,
    replaceAll,
  };
}

export type ProgressController = ReturnType<typeof useProgress>;
