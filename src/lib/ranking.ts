import { INGREDIENTS } from "../data/ingredients";
import { INGREDIENT_ROLE, RARITY_RANK } from "../data/lookups";
import type { PriorityTier, Rarity, TargetScope } from "../data/types";
import { remainingUnsubmittedFusions, uniqueIngredientSlugs } from "./planner";

export interface PreservationTarget {
  slug: string;
  name: string;
  rarity: Rarity;
  role: string;
  owned: number;
  missingFusions: string[];
  needsOwnDex: boolean;
  totalEntries: number;
  extraSaves: number;
  tier: PriorityTier;
  why: string;
  unsubmittedOnHand: boolean;
  priorityBonus: number;
  reasonBadge: string | null;
}

function scanCostText(rarity: Rarity): string {
  if (rarity === "Common") return "Common — very low credit scan cost";
  if (rarity === "Rare") return "Rare — low credit scan cost";
  if (rarity === "Epic") return "Epic — moderate credit scan cost";
  if (rarity === "Legendary") return "Legendary — pricier credit scan";
  return "Mythic — high credit scan cost";
}

export function rankPreservationTargets(
  dexOwned: string[],
  inventory: Record<string, number>,
  scope: TargetScope,
): PreservationTarget[] {
  const missing = remainingUnsubmittedFusions(inventory, dexOwned, dexOwned);
  const targets: PreservationTarget[] = [];

  for (const ingredient of INGREDIENTS) {
    const uses = missing.filter((recipe) => uniqueIngredientSlugs(recipe).includes(ingredient.slug));
    if (uses.length === 0) continue;
    const owned = inventory[ingredient.slug] ?? 0;
    if (scope === "inventory" && owned <= 0) continue;
    const needsOwnDex = !dexOwned.includes(ingredient.slug);
    const totalEntries = uses.length + (needsOwnDex ? 1 : 0);
    const extraSaves = totalEntries - 1;
    const cheap = RARITY_RANK[ingredient.rarity] <= 2;
    const unsubmittedOnHand = owned > 0 && needsOwnDex;
    const priorityBonus = unsubmittedOnHand ? 1 : 0;
    let tier: PriorityTier;
    if (extraSaves <= 0) tier = "Skip — Farm Another";
    else if (uses.length >= 2) tier = "Top Target";
    else if (!cheap) tier = "Top Target";
    else if (ingredient.rarity === "Epic") tier = "Top Target";
    else tier = "Worth Scanning";
    if (unsubmittedOnHand && tier === "Worth Scanning") tier = "Top Target";

    const names = uses.map((recipe) => recipe.name).join(", ");
    const role = INGREDIENT_ROLE[ingredient.slug] ?? "";
    const costLabel = scanCostText(ingredient.rarity) + (role === "Protocol" ? " (Protocol)" : "");
    let why: string;
    if (tier === "Skip — Farm Another") {
      why = `${costLabel}; already in your Scourgedex and used by only ${names}, so preserving it adds no missing entry. Grab another copy off the Friday conveyor instead.`;
    } else {
      const covers = `1 Scourge ${ingredient.name} covers ${names}${needsOwnDex ? " + its own Scourgedex slot" : ""}`;
      why =
        costLabel +
        "; " +
        covers +
        "." +
        (cheap ? "" : " Worth it if you have Credits to spare, since it saves hunting more hard Scourge parts.");
    }
    if (unsubmittedOnHand) {
      why +=
        " You already have this Scourge copy on hand and it is still missing from your Scourgedex, so Fusion Preservation is a guaranteed 2-for-1: craft the fusion and submit this copy.";
    }

    targets.push({
      slug: ingredient.slug,
      name: ingredient.name,
      rarity: ingredient.rarity,
      role,
      owned,
      missingFusions: uses.map((recipe) => recipe.name),
      needsOwnDex,
      totalEntries,
      extraSaves,
      tier,
      why,
      unsubmittedOnHand,
      priorityBonus,
      reasonBadge: unsubmittedOnHand ? "On hand · not in Scourgedex · 2-for-1" : null,
    });
  }

  const tierRank: Record<PriorityTier, number> = {
    "Top Target": 0,
    "Worth Scanning": 1,
    "Skip — Farm Another": 2,
  };
  targets.sort((a, b) => {
    const byTier = tierRank[a.tier] - tierRank[b.tier];
    if (byTier !== 0) return byTier;
    const byBonus = b.priorityBonus - a.priorityBonus;
    if (byBonus !== 0) return byBonus;
    if (scope === "all" && (a.owned > 0) !== (b.owned > 0)) return a.owned > 0 ? -1 : 1;
    const bySaves = b.extraSaves - a.extraSaves;
    if (bySaves !== 0) return bySaves;
    const byRarity = RARITY_RANK[a.rarity] - RARITY_RANK[b.rarity];
    if (byRarity !== 0) return byRarity;
    return a.name.localeCompare(b.name);
  });
  return targets;
}
