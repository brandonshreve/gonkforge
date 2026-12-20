import { BOOK } from "./book";
import { INGREDIENTS } from "./ingredients";
import { RECIPES } from "./recipes";
import type { BookDroid, DexDroid, IngredientInfo, Rarity, RarityFilter, RoleFilter } from "./types";
import { normalize } from "../lib/normalize";

export const RARITIES: Rarity[] = ["Common", "Rare", "Epic", "Legendary", "Mythic"];
export const RARITY_OPTIONS: RarityFilter[] = ["All", "Common", "Rare", "Epic", "Legendary", "Mythic"];
export const ROLE_OPTIONS: RoleFilter[] = ["All", "Worker", "Astromech", "Battle", "Protocol"];

export const RARITY_RANK: Record<Rarity, number> = {
  Common: 0,
  Rare: 1,
  Epic: 2,
  Legendary: 3,
  Mythic: 4,
};

export const INGREDIENT_BY_SLUG: Record<string, IngredientInfo> = Object.fromEntries(
  INGREDIENTS.map((ingredient) => [ingredient.slug, ingredient]),
);

export const BOOK_BY_SLUG: Record<string, BookDroid> = Object.fromEntries(BOOK.map((droid) => [droid.slug, droid]));

export const FUSION_SLUGS: string[] = RECIPES.map((recipe) => recipe.slug);
export const INGREDIENT_SLUGS: string[] = INGREDIENTS.map((ingredient) => ingredient.slug);

export const DISPLAY_NAME: Record<string, string> = {};
for (const droid of BOOK) DISPLAY_NAME[droid.slug] = droid.name;
for (const ingredient of INGREDIENTS) DISPLAY_NAME[ingredient.slug] = ingredient.name;
for (const recipe of RECIPES) DISPLAY_NAME[recipe.slug] = recipe.name;

export const NAME_LOOKUP: Record<string, string> = {};
for (const droid of BOOK) {
  NAME_LOOKUP[normalize(droid.name)] = droid.slug;
  NAME_LOOKUP[normalize(droid.slug)] = droid.slug;
}
for (const ingredient of INGREDIENTS) {
  NAME_LOOKUP[normalize(ingredient.name)] = ingredient.slug;
  NAME_LOOKUP[normalize(ingredient.slug)] = ingredient.slug;
}
for (const recipe of RECIPES) {
  NAME_LOOKUP[normalize(recipe.name)] = recipe.slug;
  NAME_LOOKUP[normalize(recipe.slug)] = recipe.slug;
}
NAME_LOOKUP.j094mn = "jo9-4mn";
NAME_LOOKUP.id = "id10";

export const DEX_DROIDS: DexDroid[] = [
  ...RECIPES.map((recipe) => ({
    name: recipe.name,
    slug: recipe.slug,
    rarity: recipe.rarity,
    kind: "Fusion" as const,
  })),
  ...INGREDIENTS.map((ingredient) => ({
    name: ingredient.name,
    slug: ingredient.slug,
    rarity: ingredient.rarity,
    kind: "Ingredient" as const,
  })),
];

export const INGREDIENT_ROLE: Record<string, string> = { pz: "Protocol" };

const PICTURED = new Set(BOOK.filter((droid) => droid.hasPicture).map((droid) => droid.slug));

export function hasDroidPicture(slug: string): boolean {
  return PICTURED.has(slug);
}

export function rarityOf(slug: string): Rarity {
  return BOOK_BY_SLUG[slug]?.rarity ?? INGREDIENT_BY_SLUG[slug]?.rarity ?? "Common";
}
