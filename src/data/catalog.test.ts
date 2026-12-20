import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOOK } from "./book";
import { INGREDIENTS } from "./ingredients";
import { FUSION_SLUGS, INGREDIENT_SLUGS } from "./lookups";
import { RECIPES } from "./recipes";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("catalog", () => {
  it("keeps the verified v1.41–v1.42 counts", () => {
    expect(RECIPES).toHaveLength(28);
    expect(INGREDIENTS).toHaveLength(38);
    expect(BOOK).toHaveLength(101);
    expect(new Set(BOOK.map((droid) => droid.slug)).size).toBe(101);
    expect(BOOK.filter((droid) => droid.hasPicture)).toHaveLength(101);
    expect(BOOK.filter((droid) => !droid.hasPicture)).toHaveLength(0);
    const counts = [1, 2, 3, 4, 5].map((page) => BOOK.filter((droid) => droid.page === page).length);
    expect(counts).toEqual([21, 21, 21, 21, 17]);
  });

  it("points every recipe ingredient at a real ingredient", () => {
    for (const recipe of RECIPES) {
      expect(recipe.ingredients).toHaveLength(3);
      for (const ingredient of recipe.ingredients) {
        expect(INGREDIENT_SLUGS).toContain(ingredient.slug);
      }
    }
    expect(FUSION_SLUGS).toHaveLength(28);
    expect(new Set([...FUSION_SLUGS, ...INGREDIENT_SLUGS]).size).toBe(66);
  });

  it("has an individual portrait for every Scourgedex droid", () => {
    for (const droid of BOOK) {
      expect(droid.hasPicture).toBe(true);
      expect(existsSync(path.join(root, "public/droids", `${droid.slug}.png`))).toBe(true);
    }
  });
});
