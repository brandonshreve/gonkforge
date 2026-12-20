import { BOOK } from "./book";
import { FUSION_SLUGS, INGREDIENT_SLUGS } from "./lookups";
import type { BookDroid } from "./types";

export const SCOURGEDEX_PAGE_COUNT = 5;
export const SCOURGEDEX_PAGE_SIZE = 21;
export const SCOURGEDEX_COLUMNS = 7;
export const SCOURGEDEX_ROWS = 3;

export const FUSION_RELEVANT_SLUGS: ReadonlySet<string> = new Set([...FUSION_SLUGS, ...INGREDIENT_SLUGS]);

export function bookPages(): BookDroid[][] {
  return Array.from({ length: SCOURGEDEX_PAGE_COUNT }, (_, index) => BOOK.filter((droid) => droid.page === index + 1));
}

export function droidsOnPage(page: number): BookDroid[] {
  return BOOK.filter((droid) => droid.page === page);
}

export function isFusionRelevant(slug: string): boolean {
  return FUSION_RELEVANT_SLUGS.has(slug);
}
