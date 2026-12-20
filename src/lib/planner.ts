import { BOOK } from "../data/book";
import { DISPLAY_NAME, FUSION_SLUGS, INGREDIENT_BY_SLUG, RARITY_RANK } from "../data/lookups";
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
  holdNote: string | null;
}

export interface ExtraPlan {
  recipe: Recipe;
  via: PlanSlot;
  usedBy: string;
  left: PlanSlot;
  others: PlanSlot[];
  holdNote: string | null;
}

export interface Leftover {
  slug: string;
  name: string;
  count: number;
  safe: boolean;
  badge: string;
}

export type OnHandKind = "fusion" | "ingredient" | "book";

export interface OnHandSubmit {
  slug: string;
  name: string;
  kind: OnHandKind;
  onHand: number;
  copiesNeeded: number;
  spareCopies: number;
  neededBy: string[];
  note: string;
}

export interface PlanResult {
  recommended: CraftPlan[];
  extras: ExtraPlan[];
  leftovers: Leftover[];
  readyToSubmit: OnHandSubmit[];
  safeToSubmit: OnHandSubmit[];
  holdForFusion: OnHandSubmit[];
}

export const HOLD_FOR_FUSION_NOTE =
  "Not in Scourgedex yet — hold for fusion and roll Fusion Preservation for a 2-for-1 (craft + submit both)!";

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

function displayName(slug: string): string {
  return DISPLAY_NAME[slug] ?? slug;
}

export function coveredFusionSlugs(inventory: Record<string, number>, hidden: string[]): Set<string> {
  const covered = new Set(hidden);
  for (const recipe of RECIPES) {
    if ((inventory[recipe.slug] ?? 0) > 0) covered.add(recipe.slug);
  }
  return covered;
}

export function remainingUnsubmittedFusions(
  inventory: Record<string, number>,
  hidden: string[],
  dexOwned: string[],
): Recipe[] {
  const covered = coveredFusionSlugs(inventory, hidden);
  return RECIPES.filter((recipe) => !covered.has(recipe.slug) && !dexOwned.includes(recipe.slug));
}

export function copiesNeededForRemainingFusions(slug: string, remaining: Recipe[]): number {
  return remaining.filter((recipe) => uniqueIngredientSlugs(recipe).includes(slug)).length;
}

function fusionNeedNames(slug: string, remaining: Recipe[]): string[] {
  return remaining.filter((recipe) => uniqueIngredientSlugs(recipe).includes(slug)).map((recipe) => recipe.name);
}

function kindOf(slug: string): OnHandKind {
  if (FUSION_SLUGS.includes(slug)) return "fusion";
  if (INGREDIENT_BY_SLUG[slug]) return "ingredient";
  return "book";
}

export function analyzeOnHandSubmissions(
  inventory: Record<string, number>,
  hidden: string[],
  dexOwned: string[],
): Pick<PlanResult, "readyToSubmit" | "safeToSubmit" | "holdForFusion"> {
  const remaining = remainingUnsubmittedFusions(inventory, hidden, dexOwned);
  const readyToSubmit: OnHandSubmit[] = [];
  const safeToSubmit: OnHandSubmit[] = [];
  const holdForFusion: OnHandSubmit[] = [];

  for (const droid of BOOK) {
    const onHand = inventory[droid.slug] ?? 0;
    if (onHand <= 0 || dexOwned.includes(droid.slug)) continue;

    const kind = kindOf(droid.slug);
    const neededBy = fusionNeedNames(droid.slug, remaining);
    const copiesNeeded = neededBy.length;
    const spareCopies = Math.max(0, onHand - copiesNeeded);
    const mustHold = copiesNeeded > 0 && onHand <= copiesNeeded;

    if (kind === "fusion") {
      const holdHint =
        copiesNeeded > 0
          ? ` Also a required Scourge ingredient for ${neededBy.join(", ")}. Hold it and roll Fusion Preservation before submitting.`
          : "";
      readyToSubmit.push({
        slug: droid.slug,
        name: droid.name,
        kind,
        onHand,
        copiesNeeded,
        spareCopies,
        neededBy,
        note: `Already in your base and not in the Scourgedex yet. Submit this copy instead of crafting a duplicate.${holdHint}`,
      });
      if (mustHold) {
        holdForFusion.push({
          slug: droid.slug,
          name: droid.name,
          kind,
          onHand,
          copiesNeeded,
          spareCopies,
          neededBy,
          note: HOLD_FOR_FUSION_NOTE,
        });
      }
      continue;
    }

    if (mustHold) {
      holdForFusion.push({
        slug: droid.slug,
        name: droid.name,
        kind,
        onHand,
        copiesNeeded,
        spareCopies,
        neededBy,
        note: HOLD_FOR_FUSION_NOTE,
      });
      continue;
    }

    const spareNote =
      copiesNeeded > 0
        ? `${spareCopies} spare ${spareCopies === 1 ? "copy" : "copies"} after covering ${neededBy.join(", ")}.`
        : "Not needed for any remaining unsubmitted fusion.";
    safeToSubmit.push({
      slug: droid.slug,
      name: droid.name,
      kind,
      onHand,
      copiesNeeded,
      spareCopies: copiesNeeded > 0 ? spareCopies : onHand,
      neededBy,
      note: spareNote,
    });
  }

  const byName = (a: OnHandSubmit, b: OnHandSubmit) => a.name.localeCompare(b.name);
  readyToSubmit.sort(byName);
  safeToSubmit.sort(byName);
  holdForFusion.sort(byName);
  return { readyToSubmit, safeToSubmit, holdForFusion };
}

function holdNoteFor(slug: string, holdForFusion: OnHandSubmit[]): string | null {
  return holdForFusion.some((item) => item.slug === slug) ? HOLD_FOR_FUSION_NOTE : null;
}

export function planCrafts(inventory: Record<string, number>, hidden: string[], dexOwned: string[]): PlanResult {
  const remaining: Record<string, number> = { ...inventory };
  const covered = coveredFusionSlugs(inventory, hidden);
  const candidates = RECIPES.filter((recipe) => !covered.has(recipe.slug));
  const submissions = analyzeOnHandSubmissions(inventory, hidden, dexOwned);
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
      left: { slug: left, name: displayName(left) },
      others: splitSlots(recipe, left),
      why: "",
      preservationNote: null,
      holdNote: null,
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
    plan.holdNote = holdNoteFor(left, submissions.holdForFusion);
    const alternatives = uniqueIngredientSlugs(plan.recipe).filter((slug) => slug !== left);
    const sortedAlternatives = alternatives.slice().sort((a, b) => RARITY_RANK[ingredientRarity(a)] - RARITY_RANK[ingredientRarity(b)]);
    const cheapest = sortedAlternatives[0];
    const priciest = sortedAlternatives[sortedAlternatives.length - 1];
    const reasons = [`${plan.recipe.rarity} output`, `left slot: Scourge ${plan.left.name} (${leftRarity})`];
    if (cheapest && RARITY_RANK[ingredientRarity(cheapest)] <= 1 && RARITY_RANK[leftRarity] >= 2) {
      reasons.push(`its other part, ${displayName(cheapest)}, is an easy Scourge grab too`);
    } else if (priciest && RARITY_RANK[ingredientRarity(priciest)] >= 3) {
      reasons.push(
        `its other part, ${displayName(priciest)} (${ingredientRarity(priciest)}), is hard to get as Scourge, so this copy is best spent here`,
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
      if (leftSlug === via && usedBy === "") usedBy = displayName(recipeSlug);
    });
    if (usedBy === "") continue;
    extras.push({
      recipe,
      via: { slug: via, name: displayName(via) },
      usedBy,
      left: { slug: via, name: displayName(via) },
      others: splitSlots(recipe, via),
      holdNote: holdNoteFor(via, submissions.holdForFusion),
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
      name: displayName(slug),
      count,
      safe: inDex && !neededByExtra,
      badge,
    });
  }
  leftovers.sort((a, b) => a.name.localeCompare(b.name));

  return { recommended, extras, leftovers, ...submissions };
}
