import { DISPLAY_NAME } from "../data/lookups";
import {
  PATH_IDS,
  REBIRTH_PATHS,
  type PathId,
  type RebirthRequirement,
  type RebirthRequirementTier,
  type RebirthRow,
} from "../data/rebirthPaths";
import { RECIPES } from "../data/recipes";

export const HORIZONS = [12, 20, 50] as const;
export type Horizon = (typeof HORIZONS)[number];

export const MIN_CURRENT_REBIRTH = 0;
export const MAX_CURRENT_REBIRTH = 49;

export interface UpcomingNeed {
  rebirth: number;
  tier: RebirthRequirementTier;
}

export interface KeepEntry {
  slug: string;
  name: string;
  needs: UpcomingNeed[];
  nextRebirth: number;
  nextTier: RebirthRequirementTier;
  appearances: number;
  multiUse: boolean;
}

export interface SellEntry {
  slug: string;
  name: string;
  lastRebirth: number;
  lastTier: RebirthRequirementTier;
}

export interface FusionStandIn {
  slug: string;
  name: string;
  covered: { slug: string; name: string }[];
}

export interface OptimizerResult {
  path: PathId;
  currentRebirth: number;
  horizon: Horizon;
  nextRebirth: RebirthRow | null;
  keep: KeepEntry[];
  sell: SellEntry[];
  mvps: KeepEntry[];
  fusionStandIns: FusionStandIn[];
}

export function isHorizon(value: unknown): value is Horizon {
  return value === 12 || value === 20 || value === 50;
}

export function clampCurrentRebirth(value: number): number {
  if (!Number.isFinite(value)) return MIN_CURRENT_REBIRTH;
  return Math.min(MAX_CURRENT_REBIRTH, Math.max(MIN_CURRENT_REBIRTH, Math.trunc(value)));
}

export function droidLabel(slug: string): string {
  return DISPLAY_NAME[slug] ?? slug;
}

export function formatNeedLadder(needs: UpcomingNeed[]): string {
  return needs.map((need) => `RB ${need.rebirth} ${need.tier}`).join(" → ");
}

function rowsInRange(path: PathId, fromExclusive: number, toInclusive: number): RebirthRow[] {
  return REBIRTH_PATHS[path].filter((row) => row.rebirth > fromExclusive && row.rebirth <= toInclusive);
}

function collectNeeds(rows: RebirthRow[]): Map<string, UpcomingNeed[]> {
  const needs = new Map<string, UpcomingNeed[]>();
  for (const row of rows) {
    for (const requirement of row.droids) {
      const list = needs.get(requirement.slug) ?? [];
      list.push({ rebirth: row.rebirth, tier: requirement.tier });
      needs.set(requirement.slug, list);
    }
  }
  return needs;
}

function lastRequirement(path: PathId, slug: string, throughRebirth: number): RebirthRequirement & { rebirth: number } {
  let last: (RebirthRequirement & { rebirth: number }) | null = null;
  for (const row of REBIRTH_PATHS[path]) {
    if (row.rebirth > throughRebirth) break;
    for (const requirement of row.droids) {
      if (requirement.slug === slug) last = { ...requirement, rebirth: row.rebirth };
    }
  }
  if (!last) throw new Error(`No requirement for ${slug} on path ${path} through RB ${throughRebirth}`);
  return last;
}

export function nextRebirthRow(path: PathId, currentRebirth: number): RebirthRow | null {
  const next = clampCurrentRebirth(currentRebirth) + 1;
  return REBIRTH_PATHS[path].find((row) => row.rebirth === next) ?? null;
}

export function keepList(path: PathId, currentRebirth: number, horizon: Horizon): KeepEntry[] {
  const current = clampCurrentRebirth(currentRebirth);
  const needs = collectNeeds(rowsInRange(path, current, horizon));
  const entries: KeepEntry[] = [];
  for (const [slug, slugNeeds] of needs) {
    const first = slugNeeds[0];
    if (!first) continue;
    entries.push({
      slug,
      name: droidLabel(slug),
      needs: slugNeeds,
      nextRebirth: first.rebirth,
      nextTier: first.tier,
      appearances: slugNeeds.length,
      multiUse: slugNeeds.length >= 2,
    });
  }
  entries.sort((a, b) => a.nextRebirth - b.nextRebirth || a.name.localeCompare(b.name));
  return entries;
}

export function safeToSellList(path: PathId, currentRebirth: number, horizon: Horizon): SellEntry[] {
  const current = clampCurrentRebirth(currentRebirth);
  if (current === 0) return [];
  const upcoming = collectNeeds(rowsInRange(path, current, horizon));
  const seen = new Set<string>();
  for (const row of rowsInRange(path, 0, current)) {
    for (const requirement of row.droids) seen.add(requirement.slug);
  }
  const entries: SellEntry[] = [];
  for (const slug of seen) {
    if (upcoming.has(slug)) continue;
    const last = lastRequirement(path, slug, current);
    entries.push({
      slug,
      name: droidLabel(slug),
      lastRebirth: last.rebirth,
      lastTier: last.tier,
    });
  }
  entries.sort((a, b) => b.lastRebirth - a.lastRebirth || a.name.localeCompare(b.name));
  return entries;
}

export function fusionStandIns(path: PathId, currentRebirth: number, horizon: Horizon): FusionStandIn[] {
  const upcoming = new Set(keepList(path, currentRebirth, horizon).map((entry) => entry.slug));
  const standIns: FusionStandIn[] = [];
  for (const recipe of RECIPES) {
    const coveredSlugs: string[] = [];
    for (const ingredient of recipe.ingredients) {
      if (!upcoming.has(ingredient.slug) || coveredSlugs.includes(ingredient.slug)) continue;
      coveredSlugs.push(ingredient.slug);
    }
    if (coveredSlugs.length < 2) continue;
    standIns.push({
      slug: recipe.slug,
      name: recipe.name,
      covered: coveredSlugs.map((slug) => ({ slug, name: droidLabel(slug) })),
    });
  }
  standIns.sort((a, b) => b.covered.length - a.covered.length || a.name.localeCompare(b.name));
  return standIns;
}

export function optimizeRebirthPath(path: PathId, currentRebirth: number, horizon: Horizon): OptimizerResult {
  if (!PATH_IDS.includes(path)) throw new Error(`Unknown rebirth path: ${path}`);
  const current = clampCurrentRebirth(currentRebirth);
  const keep = keepList(path, current, horizon);
  return {
    path,
    currentRebirth: current,
    horizon,
    nextRebirth: nextRebirthRow(path, current),
    keep,
    sell: safeToSellList(path, current, horizon),
    mvps: keep.filter((entry) => entry.multiUse),
    fusionStandIns: fusionStandIns(path, current, horizon),
  };
}
