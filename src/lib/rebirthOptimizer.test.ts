import { describe, expect, it } from "vitest";
import { formatNeedLadder, fusionStandIns, optimizeRebirthPath } from "./rebirthOptimizer";
import { sanitizeRebirthOptimizerPrefs } from "./rebirthOptimizerStorage";

describe("optimizeRebirthPath", () => {
  it("keeps Path 6 Gonk through the Super Rebirth sprint and lists the upgrade ladder", () => {
    const start = optimizeRebirthPath(6, 0, 12);
    const gonk = start.keep.find((entry) => entry.slug === "gonk");
    expect(gonk?.needs).toEqual([
      { rebirth: 1, tier: "Default" },
      { rebirth: 5, tier: "Gold" },
      { rebirth: 9, tier: "Diamond" },
      { rebirth: 12, tier: "Rainbow" },
    ]);
    expect(formatNeedLadder(gonk!.needs)).toBe("RB 1 Default → RB 5 Gold → RB 9 Diamond → RB 12 Rainbow");
    expect(gonk?.multiUse).toBe(true);
    expect(start.mvps.some((entry) => entry.slug === "gonk")).toBe(true);
    expect(start.nextRebirth?.droids.map((droid) => droid.slug)).toEqual(["gonk", "id10", "mouse"]);
    expect(start.sell).toEqual([]);
  });

  it("marks Path 6 ID10 and Mouse safe to sell after RB 1, while Gonk stays on the keep list", () => {
    const afterOne = optimizeRebirthPath(6, 1, 12);
    expect(afterOne.sell.map((entry) => entry.slug).sort()).toEqual(["id10", "mouse"]);
    expect(afterOne.keep.some((entry) => entry.slug === "gonk")).toBe(true);
    expect(afterOne.keep.find((entry) => entry.slug === "gonk")?.needs.map((need) => need.rebirth)).toEqual([5, 9, 12]);
  });

  it("holds Path 5 Imperial Probe through the Beskar RB 10 requirement", () => {
    const start = optimizeRebirthPath(5, 0, 12);
    const probe = start.keep.find((entry) => entry.slug === "imperial-probe");
    expect(probe?.needs).toEqual([
      { rebirth: 2, tier: "Gold" },
      { rebirth: 10, tier: "Beskar" },
    ]);
    expect(start.nextRebirth?.rebirth).toBe(1);

    const afterGold = optimizeRebirthPath(5, 2, 12);
    expect(afterGold.keep.find((entry) => entry.slug === "imperial-probe")?.nextTier).toBe("Beskar");
    expect(afterGold.nextRebirth?.rebirth).toBe(3);

    const afterBeskar = optimizeRebirthPath(5, 10, 12);
    expect(afterBeskar.sell.some((entry) => entry.slug === "imperial-probe")).toBe(true);
    expect(afterBeskar.keep.some((entry) => entry.slug === "imperial-probe")).toBe(false);
  });

  it("uses the selected horizon when deciding whether a later appearance still matters", () => {
    const sprint = optimizeRebirthPath(6, 12, 12);
    expect(sprint.keep).toEqual([]);
    expect(sprint.sell.some((entry) => entry.slug === "gonk")).toBe(true);

    const deep = optimizeRebirthPath(6, 12, 55);
    const gonk = deep.keep.find((entry) => entry.slug === "gonk");
    expect(gonk?.needs).toEqual([
      { rebirth: 21, tier: "Beskar" },
      { rebirth: 36, tier: "Kyber" },
    ]);
    expect(deep.sell.some((entry) => entry.slug === "gonk")).toBe(false);
  });

  it("sells Path 1's opening trio after RB 1 because they never return", () => {
    const afterOne = optimizeRebirthPath(1, 1, 55);
    expect(afterOne.sell.map((entry) => entry.slug).sort()).toEqual(["cb", "drk-1-probe", "pit"]);
    expect(afterOne.nextRebirth?.droids.map((droid) => droid.slug)).toEqual(["bdx-explorer", "2bb", "bal-core"]);
  });

  it("detects fusion stand-ins whose ingredients cover two or more upcoming requirements", () => {
    const path2 = fusionStandIns(2, 0, 12);
    const ion = path2.find((entry) => entry.slug === "ion-probe");
    expect(ion?.covered.map((droid) => droid.slug).sort()).toEqual(["id10", "mouse"]);

    const path5 = fusionStandIns(5, 0, 12);
    const lft = path5.find((entry) => entry.slug === "lft-3r");
    expect(lft?.covered.map((droid) => droid.slug).sort()).toEqual(["gonk", "imperial-probe"]);

    const path1 = fusionStandIns(1, 0, 12);
    expect(path1.every((entry) => entry.covered.length >= 2)).toBe(true);
    expect(path1.some((entry) => entry.slug === "ion-probe")).toBe(false);
  });
});

describe("rebirth optimizer prefs", () => {
  it("falls back to defaults and clamps out-of-range values", () => {
    expect(sanitizeRebirthOptimizerPrefs(null)).toEqual({ path: 1, currentRebirth: 0, horizon: 12 });
    expect(sanitizeRebirthOptimizerPrefs({ path: 9, currentRebirth: 80, horizon: 15 })).toEqual({
      path: 1,
      currentRebirth: 54,
      horizon: 12,
    });
    expect(sanitizeRebirthOptimizerPrefs({ path: 6, currentRebirth: 7, horizon: 50 })).toEqual({
      path: 6,
      currentRebirth: 7,
      horizon: 55,
    });
    expect(sanitizeRebirthOptimizerPrefs({ path: 6, currentRebirth: 7, horizon: 55 })).toEqual({
      path: 6,
      currentRebirth: 7,
      horizon: 55,
    });
  });
});
