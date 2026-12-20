export type PlannerMark = "empty" | "dex" | "base";

export function plannerMarkOf(inDex: boolean, count: number): PlannerMark {
  if (count > 0) return "base";
  if (inDex) return "dex";
  return "empty";
}

export function nextPlannerMark(inDex: boolean, count: number, reset = false): { inDex: boolean; count: number } {
  if (reset || count > 0) return { inDex: false, count: 0 };
  if (!inDex) return { inDex: true, count: 0 };
  return { inDex: true, count: 1 };
}
