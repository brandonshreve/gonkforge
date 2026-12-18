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
});
