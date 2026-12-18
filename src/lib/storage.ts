import { BOOK, DEX_TIERS } from "../data/book";
import type { ProgressState } from "./codec";

const STORAGE_KEY = "gonkforge.progress.v1";
const BOOK_SLUGS = new Set(BOOK.map((droid) => droid.slug));

export function emptyProgress(): ProgressState {
  return { droidex: {}, dexOwned: [], inventory: {} };
}

function sanitize(value: unknown): ProgressState {
  if (!value || typeof value !== "object") return emptyProgress();
  const raw = value as Partial<ProgressState>;
  const droidex: Record<string, number> = {};
  if (raw.droidex && typeof raw.droidex === "object") {
    for (const [slug, tier] of Object.entries(raw.droidex)) {
      if (!BOOK_SLUGS.has(slug) || typeof tier !== "number" || !Number.isInteger(tier)) continue;
      if (tier < 0 || tier >= DEX_TIERS.length) continue;
      droidex[slug] = tier;
    }
  }
  const dexOwned: string[] = [];
  if (Array.isArray(raw.dexOwned)) {
    for (const slug of raw.dexOwned) {
      if (typeof slug === "string" && BOOK_SLUGS.has(slug) && !dexOwned.includes(slug)) dexOwned.push(slug);
    }
  }
  const inventory: Record<string, number> = {};
  if (raw.inventory && typeof raw.inventory === "object") {
    for (const [slug, count] of Object.entries(raw.inventory)) {
      if (!BOOK_SLUGS.has(slug) || typeof count !== "number" || !Number.isInteger(count) || count <= 0) continue;
      inventory[slug] = count;
    }
  }
  return { droidex, dexOwned, inventory };
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    return sanitize(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable in private browsing. The progress code still works.
  }
}
