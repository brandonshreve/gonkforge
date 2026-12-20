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

  it("does not recommend crafting a fusion that is already on hand and unsubmitted", () => {
    const plan = planCrafts({ "ax-l": 1, ig: 1, mph: 1 }, [], []);
    expect(plan.recommended.map((craft) => craft.recipe.slug)).not.toContain("ax-l");
    expect(plan.extras.map((extra) => extra.recipe.slug)).not.toContain("ax-l");
    expect(plan.readyToSubmit).toEqual([
      expect.objectContaining({
        slug: "ax-l",
        name: "AX-L",
        kind: "fusion",
        onHand: 1,
      }),
    ]);
    expect(plan.readyToSubmit[0]?.note).toContain("Submit this copy instead of crafting a duplicate");
  });

  it("treats an unsubmitted fusion on hand as covering its ingredient needs", () => {
    const plan = planCrafts({ "kl-nk": 1, pz: 1 }, [], []);
    expect(plan.recommended.map((craft) => craft.recipe.slug)).not.toContain("kl-nk");
    expect(plan.readyToSubmit.map((item) => item.slug)).toEqual(["kl-nk"]);
    expect(plan.safeToSubmit).toEqual([
      expect.objectContaining({
        slug: "pz",
        copiesNeeded: 0,
        spareCopies: 1,
      }),
    ]);
    expect(plan.holdForFusion).toEqual([]);
  });

  it("marks an unsubmitted ingredient with no remaining fusion need as safe to submit", () => {
    const plan = planCrafts({ pz: 1 }, ["kl-nk"], []);
    expect(plan.recommended).toEqual([]);
    expect(plan.safeToSubmit).toEqual([
      expect.objectContaining({
        slug: "pz",
        kind: "ingredient",
        onHand: 1,
        copiesNeeded: 0,
      }),
    ]);
    expect(plan.holdForFusion).toEqual([]);
  });

  it("marks a spare unsubmitted ingredient copy as safe to submit", () => {
    const plan = planCrafts({ pz: 2 }, [], []);
    expect(plan.recommended[0]?.recipe.slug).toBe("kl-nk");
    expect(plan.safeToSubmit).toEqual([
      expect.objectContaining({
        slug: "pz",
        onHand: 2,
        copiesNeeded: 1,
        spareCopies: 1,
      }),
    ]);
    expect(plan.holdForFusion).toEqual([]);
    expect(plan.recommended[0]?.holdNote).toBeNull();
  });

  it("holds an unsubmitted ingredient that is still needed for a remaining fusion", () => {
    const plan = planCrafts({ pz: 1 }, [], []);
    expect(plan.recommended[0]?.recipe.slug).toBe("kl-nk");
    expect(plan.recommended[0]?.left.slug).toBe("pz");
    expect(plan.recommended[0]?.holdNote).toBe(
      "Not in Scourgedex yet — hold for fusion and roll Fusion Preservation for a 2-for-1 (craft + submit both)!",
    );
    expect(plan.holdForFusion).toEqual([
      expect.objectContaining({
        slug: "pz",
        onHand: 1,
        copiesNeeded: 1,
        spareCopies: 0,
        neededBy: ["KL-NK"],
      }),
    ]);
    expect(plan.safeToSubmit).toEqual([]);
  });
});
