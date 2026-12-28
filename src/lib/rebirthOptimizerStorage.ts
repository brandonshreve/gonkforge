import { isPathId, type PathId } from "../data/rebirthPaths";
import { clampCurrentRebirth, isHorizon, type Horizon } from "./rebirthOptimizer";

const STORAGE_KEY = "gonkforge.rebirthOptimizer.v1";

export interface RebirthOptimizerPrefs {
  path: PathId;
  currentRebirth: number;
  horizon: Horizon;
}

export const DEFAULT_REBIRTH_OPTIMIZER_PREFS: RebirthOptimizerPrefs = {
  path: 1,
  currentRebirth: 0,
  horizon: 12,
};

export function sanitizeRebirthOptimizerPrefs(value: unknown): RebirthOptimizerPrefs {
  if (!value || typeof value !== "object") return { ...DEFAULT_REBIRTH_OPTIMIZER_PREFS };
  const raw = value as Omit<Partial<RebirthOptimizerPrefs>, "horizon"> & { horizon?: unknown };
  return {
    path: isPathId(raw.path) ? raw.path : DEFAULT_REBIRTH_OPTIMIZER_PREFS.path,
    currentRebirth:
      typeof raw.currentRebirth === "number"
        ? clampCurrentRebirth(raw.currentRebirth)
        : DEFAULT_REBIRTH_OPTIMIZER_PREFS.currentRebirth,
    horizon: raw.horizon === 50 ? 55 : isHorizon(raw.horizon) ? raw.horizon : DEFAULT_REBIRTH_OPTIMIZER_PREFS.horizon,
  };
}

export function loadRebirthOptimizerPrefs(): RebirthOptimizerPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REBIRTH_OPTIMIZER_PREFS };
    return sanitizeRebirthOptimizerPrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_REBIRTH_OPTIMIZER_PREFS };
  }
}

export function saveRebirthOptimizerPrefs(prefs: RebirthOptimizerPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeRebirthOptimizerPrefs(prefs)));
  } catch {
    // Storage can be unavailable in private browsing. The optimizer still works for this visit.
  }
}
