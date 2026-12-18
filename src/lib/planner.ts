import { DISPLAY_NAME, INGREDIENT_BY_SLUG, RARITY_RANK } from "../data/lookups";
import { RECIPES } from "../data/recipes";
import type { Rarity, Recipe } from "../data/types";

export interface PlanSlot {
  name: string;
  slug: string;
}

export interface CraftPlan {
  recipe: Recipe;
  left: PlanSlot;
  others: PlanSlot[];
  why: string;
  preservationNote: string | null;
}

export interface ExtraPlan {
  recipe: Recipe;
  via: PlanSlot;
  usedBy: string;
  left: PlanSlot;
  others: PlanSlot[];
}

export interface Leftover {
  slug: string;
  name: string;
  count: number;
  safe: boolean;
  badge: string;
}

export interface PlanResult {
  recommended: CraftPlan[];
  extras: ExtraPlan[];
  leftovers: Leftover[];
}

export function uniqueIngredientSlugs(recipe: Recipe): string[] {
  const slugs: string[] = [];
  for (const ingredient of recipe.ingredients) {
    if (!slugs.includes(ingredient.slug)) slugs.push(ingredient.slug);
  }
  return slugs;
}

function ingredientRarity(slug: string): Rarity {
  return INGREDIENT_BY_SLUG[slug]?.rarity ?? "Common";
}

function cheapAlternatives(recipe: Recipe): number {
  return uniqueIngredientSlugs(recipe).filter((slug) => RARITY_RANK[ingredientRarity(slug)] <= 1).length;
}

function splitSlots(recipe: Recipe, leftSlug: string): PlanSlot[] {
  const slots = recipe.ingredients.map((ingredient) => ({ name: ingredient.name, slug: ingredient.slug }));
  const index = slots.findIndex((slot) => slot.slug === leftSlug);
  if (index >= 0) slots.splice(index, 1);
  return slots;
}

export function planCrafts(inventory: Record<string, number>, hidden: string[], dexOwned: string[]): PlanResult {
  const remaining: Record<string, number> = { ...inventory };
  const candidates = RECIPES.filter((recipe) => !hidden.includes(recipe.slug));
  const order = candidates
    .map((recipe, index) => ({ recipe, index }))
    .sort((a, b) => {
      const byRarity = RARITY_RANK[b.recipe.rarity] - RARITY_RANK[a.recipe.rarity];
      if (byRarity !== 0) return byRarity;
      const byCheap = cheapAlternatives(a.recipe) - cheapAlternatives(b.recipe);
      if (byCheap !== 0) return byCheap;
      return a.index - b.index;
    })
    .map((entry) => entry.recipe);

  const recommended: CraftPlan[] = [];
  const assignedBy = new Map<string, string>();

  for (const recipe of order) {
    const options = uniqueIngredientSlugs(recipe).filter((slug) => (remaining[slug] ?? 0) > 0);
    if (options.length === 0) continue;
    options.sort((a, b) => {
      const byRarity = RARITY_RANK[ingredientRarity(a)] - RARITY_RANK[ingredientRarity(b)];
      if (byRarity !== 0) return byRarity;
      const aOwned = dexOwned.includes(a) ? 0 : 1;
      const bOwned = dexOwned.includes(b) ? 0 : 1;
      return aOwned - bOwned;
    });
    const left = options[0];
    remaining[left] = (remaining[left] ?? 0) - 1;
    assignedBy.set(recipe.slug, left);
    recommended.push({
      recipe,
      left: { slug: left, name: DISPLAY_NAME[left] ?? left },
      others: splitSlots(recipe, left),
      why: "",
      preservationNote: null,
    });
  }

  const recipesUsing = (slug: string, except: string): Recipe[] =>
    candidates.filter((recipe) => recipe.slug !== except && uniqueIngredientSlugs(recipe).includes(slug));

  for (const plan of recommended) {
    const left = plan.left.slug;
    const sharedNames = recipesUsing(left, plan.recipe.slug).map((recipe) => recipe.name);
    const leftRarity = ingredientRarity(left);
    if (sharedNames.length > 0) {
      plan.preservationNote = `Fusion Preservation 2-for-1: Scourge ${plan.left.name} is also used by ${sharedNames.join(", ")}. Roll Fusion Preservation on it to keep it for that craft or a Scourgedex turn-in.`;
    } else if (RARITY_RANK[leftRarity] >= 3) {
      plan.preservationNote = `Fusion Preservation 2-for-1: Scourge ${plan.left.name} is ${leftRarity}. Roll Fusion Preservation on it to keep it for the Scourgedex.`;
    }
    const alternatives = uniqueIngredientSlugs(plan.recipe).filter((slug) => slug !== left);
    const sortedAlternatives = alternatives.slice().sort((a, b) => RARITY_RANK[ingredientRarity(a)] - RARITY_RANK[ingredientRarity(b)]);
    const cheapest = sortedAlternatives[0];
    const priciest = sortedAlternatives[sortedAlternatives.length - 1];
    const reasons = [`${plan.recipe.rarity} output`, `left slot: Scourge ${plan.left.name} (${leftRarity})`];
    if (cheapest && RARITY_RANK[ingredientRarity(cheapest)] <= 1 && RARITY_RANK[leftRarity] >= 2) {
      reasons.push(`its other part, ${DISPLAY_NAME[cheapest] ?? cheapest}, is an easy Scourge grab too`);
    } else if (priciest && RARITY_RANK[ingredientRarity(priciest)] >= 3) {
      reasons.push(
        `its other part, ${DISPLAY_NAME[priciest] ?? priciest} (${ingredientRarity(priciest)}), is hard to get as Scourge, so this copy is best spent here`,
      );
    }
    plan.why = reasons.join(" · ");
  }

  const extras: ExtraPlan[] = [];
  for (const recipe of candidates) {
    if (assignedBy.has(recipe.slug)) continue;
    const slugs = uniqueIngredientSlugs(recipe);
    const ownedEver = slugs.filter((slug) => (inventory[slug] ?? 0) > 0);
    if (ownedEver.length === 0) continue;
    const via = ownedEver.slice().sort((a, b) => RARITY_RANK[ingredientRarity(a)] - RARITY_RANK[ingredientRarity(b)])[0];
    let usedBy = "";
    assignedBy.forEach((leftSlug, recipeSlug) => {
      if (leftSlug === via && usedBy === "") usedBy = DISPLAY_NAME[recipeSlug] ?? recipeSlug;
    });
    if (usedBy === "") continue;
    extras.push({
      recipe,
      via: { slug: via, name: DISPLAY_NAME[via] ?? via },
      usedBy,
      left: { slug: via, name: DISPLAY_NAME[via] ?? via },
      others: splitSlots(recipe, via),
    });
  }
  extras.sort((a, b) => RARITY_RANK[b.recipe.rarity] - RARITY_RANK[a.recipe.rarity]);

  const leftovers: Leftover[] = [];
  for (const slug of Object.keys(inventory)) {
    if (!INGREDIENT_BY_SLUG[slug]) continue;
    const count = remaining[slug] ?? 0;
    if (count <= 0) continue;
    const neededByExtra = extras.some((extra) => extra.via.slug === slug);
    const inDex = dexOwned.includes(slug);
    let badge: string;
    if (neededByExtra) badge = "Save for a Fusion Preservation extra";
    else if (!inDex) badge = "Submit to Scourgedex!";
    else badge = "Extra (safe to use for random rarity-push fusion or sell)";
    leftovers.push({
      slug,
      name: DISPLAY_NAME[slug] ?? slug,
      count,
      safe: inDex && !neededByExtra,
      badge,
    });
  }
  leftovers.sort((a, b) => a.name.localeCompare(b.name));

  return { recommended, extras, leftovers };
}
