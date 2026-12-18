import { describe, expect, it } from "vitest";
import { RECIPES } from "../data/recipes";
import { planCrafts } from "./planner";

describe("planCrafts", () => {
  it("spends one copy on the highest-rarity craft and does not reuse it", () => {
    const one = planCrafts({ "a-lt": 1 }, [], []);
    expect(one.recommended.map((plan) => plan.recipe.slug)).toEqual(["low-mo"]);
    expect(one.recommended[0]?.left.slug).toBe("a-lt");

    const two = planCrafts({ "a-lt": 2 }, [], []);
    expect(two.recommended.map((plan) => plan.recipe.slug)).toEqual(["low-mo", "mo-tro"]);

    const kx = planCrafts({ kx: 1 }, [], []);
    expect(kx.recommended.map((plan) => plan.recipe.slug)).toEqual(["riv-3t"]);
    expect(kx.extras.map((extra) => extra.recipe.slug)).toEqual(["x-onk"]);
    expect(kx.extras[0]?.usedBy).toBe("RIV-3T");
    expect(kx.extras[0]?.via.slug).toBe("kx");
  });

  it("prefers a Scourgedex copy when two ingredients share a rarity", () => {
    const hidden = RECIPES.map((recipe) => recipe.slug).filter((slug) => slug !== "ion-probe");
    const owned = planCrafts({ mouse: 1, id10: 1 }, hidden, ["id10"]);
    expect(owned.recommended[0]?.left.slug).toBe("id10");
    const fresh = planCrafts({ mouse: 1, id10: 1 }, hidden, []);
    expect(fresh.recommended[0]?.left.slug).toBe("mouse");
  });

  it("hides fusions already in the dex and offers preservation extras", () => {
    const open = planCrafts({ gonk: 1 }, [], []);
    expect(open.recommended.map((plan) => plan.recipe.slug)).toEqual(["x-onk"]);
    expect(open.extras.map((extra) => extra.recipe.slug)).toEqual(["scrp-r", "lft-3r"]);
    expect(open.recommended[0]?.preservationNote).toContain("LFT-3R, SCRP-R");

    const hidden = planCrafts({ gonk: 1 }, ["x-onk"], []);
    expect(hidden.recommended.map((plan) => plan.recipe.slug)).toEqual(["scrp-r"]);
    expect(hidden.extras.map((extra) => extra.recipe.slug)).toEqual(["lft-3r"]);
  });

  it("flags legendary left slots and leftover badges", () => {
    const pz = planCrafts({ pz: 1 }, [], []);
    expect(pz.recommended[0]?.recipe.slug).toBe("kl-nk");
    expect(pz.recommended[0]?.left.slug).toBe("pz");
    expect(pz.recommended[0]?.preservationNote).toBe(
      "Fusion Preservation 2-for-1: Scourge PZ is Legendary. Roll Fusion Preservation on it to keep it for the Scourgedex.",
    );
    expect(pz.recommended[0]?.why).toContain("its other part, RIC (Mythic)");

    const two = planCrafts({ gonk: 2 }, [], []);
    expect(two.recommended.map((plan) => plan.recipe.slug)).toEqual(["x-onk", "scrp-r"]);
    expect(two.extras.map((extra) => extra.recipe.slug)).toEqual(["lft-3r"]);
    expect(two.leftovers).toEqual([]);

    const submit = planCrafts({ gonk: 2 }, ["x-onk", "scrp-r", "lft-3r"], []);
    expect(submit.recommended).toEqual([]);
    expect(submit.leftovers[0]?.badge).toBe("Submit to Scourgedex!");

    const safe = planCrafts({ gonk: 2 }, ["x-onk", "scrp-r", "lft-3r"], ["gonk"]);
    expect(safe.leftovers[0]).toMatchObject({
      badge: "Extra (safe to use for random rarity-push fusion or sell)",
      safe: true,
      count: 2,
    });
  });
});
