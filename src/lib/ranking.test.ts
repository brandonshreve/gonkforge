import { describe, expect, it } from "vitest";
import { FUSION_SLUGS } from "../data/lookups";
import { rankPreservationTargets } from "./ranking";

describe("rankPreservationTargets", () => {
  it("ranks multi-recipe and hard parts above single cheap scans", () => {
    const targets = rankPreservationTargets([], {}, "all");
    const alt = targets.find((target) => target.slug === "a-lt");
    const pz = targets.find((target) => target.slug === "pz");
    const pit = targets.find((target) => target.slug === "pit");

    expect(alt).toMatchObject({
      tier: "Top Target",
      missingFusions: ["LOW-MO", "MO-TRO", "SKM-MR"],
      needsOwnDex: true,
      extraSaves: 3,
    });
    expect(alt?.why).toContain("1 Scourge A-LT covers LOW-MO, MO-TRO, SKM-MR + its own Scourgedex slot.");
    expect(alt?.why.startsWith("Rare — low credit scan cost")).toBe(true);

    expect(pz).toMatchObject({ tier: "Top Target", role: "Protocol", extraSaves: 1, missingFusions: ["KL-NK"] });
    expect(pz?.why).toContain("(Protocol)");
    expect(pz?.why).toContain("Worth it if you have Credits to spare");

    expect(pit).toMatchObject({ tier: "Worth Scanning", extraSaves: 1, missingFusions: ["RO-TOR"] });
    expect(targets.findIndex((target) => target.slug === "a-lt")).toBeLessThan(
      targets.findIndex((target) => target.slug === "pz"),
    );
    expect(targets.findIndex((target) => target.slug === "pz")).toBeLessThan(
      targets.findIndex((target) => target.slug === "pit"),
    );
  });

  it("floats owned copies first inside a tier when planning every missing fusion", () => {
    const targets = rankPreservationTargets([], { mouse: 1 }, "all");
    const top = targets.filter((target) => target.tier === "Top Target");
    expect(top[0]?.slug).toBe("mouse");
    expect(top[0]?.owned).toBe(1);
    expect(top.some((target) => target.slug === "gonk" && target.extraSaves > (top[0]?.extraSaves ?? 0))).toBe(true);
  });

  it("limits the inventory scope to copies on hand", () => {
    const targets = rankPreservationTargets([], { pz: 2 }, "inventory");
    expect(targets.map((target) => target.slug)).toEqual(["pz"]);
    expect(targets[0]?.owned).toBe(2);
  });

  it("skips a part that is already submitted and only covers one fusion", () => {
    const targets = rankPreservationTargets(["pz"], {}, "all");
    const pz = targets.find((target) => target.slug === "pz");
    expect(pz?.tier).toBe("Skip — Farm Another");
    expect(pz?.extraSaves).toBe(0);
    expect(pz?.why).toContain("already in your Scourgedex and used by only KL-NK");
  });

  it("returns nothing once every fusion is in the dex", () => {
    expect(rankPreservationTargets(FUSION_SLUGS, { pz: 4 }, "all")).toEqual([]);
  });

  it("boosts an unsubmitted ingredient that is already on hand", () => {
    const baseline = rankPreservationTargets([], {}, "all");
    const boosted = rankPreservationTargets([], { pit: 1 }, "all");
    const pitBefore = baseline.find((target) => target.slug === "pit");
    const pitAfter = boosted.find((target) => target.slug === "pit");

    expect(pitBefore).toMatchObject({
      tier: "Worth Scanning",
      unsubmittedOnHand: false,
      priorityBonus: 0,
      reasonBadge: null,
    });
    expect(pitAfter).toMatchObject({
      tier: "Top Target",
      owned: 1,
      unsubmittedOnHand: true,
      priorityBonus: 1,
      reasonBadge: "On hand · not in Scourgedex · 2-for-1",
    });
    expect(pitAfter?.why).toContain("guaranteed 2-for-1");
    expect(boosted.findIndex((target) => target.slug === "pit")).toBeLessThan(
      baseline.findIndex((target) => target.slug === "pit"),
    );
  });

  it("does not boost an on-hand ingredient that is already in the Scourgedex", () => {
    const targets = rankPreservationTargets(["pz"], { pz: 1 }, "all");
    const pz = targets.find((target) => target.slug === "pz");
    expect(pz).toMatchObject({
      unsubmittedOnHand: false,
      priorityBonus: 0,
      reasonBadge: null,
      tier: "Skip — Farm Another",
    });
  });

  it("drops a fusion ingredient from preservation once that fusion is already on hand", () => {
    const targets = rankPreservationTargets([], { "kl-nk": 1, pz: 1 }, "inventory");
    expect(targets.map((target) => target.slug)).toEqual([]);
  });
});
