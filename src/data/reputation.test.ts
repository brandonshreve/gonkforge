import { describe, expect, it } from "vitest";
import {
  BOSS_B9_LEVEL,
  CONTRACTS,
  CONTRACT_TIERS,
  REPUTATION_LEVELS,
  REPUTATION_MAX_XP,
  REPUTATION_RANKS,
  SHOP_UPGRADES,
  STANDING_DEFAULT,
  STANDING_MAX,
  STANDING_MIN,
  UPGRADE_TOKEN_TOTAL,
  clampStanding,
  filterContracts,
  standingTier,
  tokenPayout,
  upgradeTokenTotal,
  xpPayout,
} from "./reputation";

describe("reputation catalog", () => {
  it("keeps the verified v1.43.2–v1.43.3 contract, upgrade, and XP totals", () => {
    expect(CONTRACTS).toHaveLength(64);
    expect(new Set(CONTRACTS.map((contract) => contract.id)).size).toBe(64);
    expect(CONTRACT_TIERS.map((tier) => CONTRACTS.filter((contract) => contract.tier === tier).length)).toEqual([16, 16, 20, 12]);
    expect(SHOP_UPGRADES).toHaveLength(8);
    expect(upgradeTokenTotal()).toBe(UPGRADE_TOKEN_TOTAL);
    for (const upgrade of SHOP_UPGRADES) {
      expect(upgrade.costs.reduce((sum, cost) => sum + cost, 0)).toBe(upgrade.totalTokens);
      expect(upgrade.costs).toHaveLength(upgrade.levelsNeeded.length);
    }
    expect(REPUTATION_LEVELS).toHaveLength(50);
    expect(REPUTATION_LEVELS[0]).toEqual({ level: 1, totalXp: 0, xpToNext: 170 });
    expect(REPUTATION_LEVELS[49]).toEqual({ level: 50, totalXp: REPUTATION_MAX_XP, xpToNext: null });
    expect(REPUTATION_RANKS.map((rank) => rank.totalXp)).toEqual([0, 2_185, 6_935, 21_685, 60_735, 230_735]);
    expect(REPUTATION_RANKS.find((rank) => rank.level === BOSS_B9_LEVEL)?.name).toBe("Underboss");
  });

  it("keeps XP totals consistent with each level's next-step cost", () => {
    for (let index = 0; index < REPUTATION_LEVELS.length - 1; index += 1) {
      const current = REPUTATION_LEVELS[index]!;
      const next = REPUTATION_LEVELS[index + 1]!;
      expect(current.xpToNext).not.toBeNull();
      expect(current.totalXp + (current.xpToNext ?? 0)).toBe(next.totalXp);
    }
  });
});

describe("contract payouts", () => {
  it("scales tokens and XP with Standing and doubles tokens with Boss B9", () => {
    const cleanSweep = CONTRACTS.find((contract) => contract.id === "special-clean-sweep");
    expect(cleanSweep).toBeDefined();
    expect(tokenPayout(cleanSweep!.tokens, 100, false)).toBe(4_000);
    expect(xpPayout(cleanSweep!.xp, 100)).toBe(2_500);
    expect(tokenPayout(cleanSweep!.tokens, 120, false)).toBe(4_800);
    expect(xpPayout(cleanSweep!.xp, 120)).toBe(3_000);
    expect(tokenPayout(cleanSweep!.tokens, 100, true)).toBe(8_000);
    expect(xpPayout(cleanSweep!.xp, 100)).toBe(2_500);
    expect(tokenPayout(cleanSweep!.tokens, 120, true)).toBe(9_600);
    expect(tokenPayout(32, 50, false)).toBe(16);
    expect(tokenPayout(32, 50, true)).toBe(32);
  });

  it("clamps Standing to the 50–150 range", () => {
    expect(clampStanding(Number.NaN)).toBe(STANDING_DEFAULT);
    expect(clampStanding(12)).toBe(STANDING_MIN);
    expect(clampStanding(188)).toBe(STANDING_MAX);
    expect(clampStanding(99.6)).toBe(100);
    expect(standingTier(50).name).toBe("Notorious");
    expect(standingTier(69).name).toBe("Notorious");
    expect(standingTier(70).name).toBe("Suspect");
    expect(standingTier(95).name).toBe("Neutral");
    expect(standingTier(105).name).toBe("Respected");
    expect(standingTier(130).name).toBe("Honored");
    expect(standingTier(150).name).toBe("Honored");
  });

  it("filters contracts by tier and search text", () => {
    expect(filterContracts(CONTRACTS, { tier: "Hard", query: "" })).toHaveLength(20);
    expect(filterContracts(CONTRACTS, { tier: "All", query: "kingpin" }).map((contract) => contract.id)).toEqual(["special-kingpin"]);
    expect(filterContracts(CONTRACTS, { tier: "Easy", query: "launderer" })).toHaveLength(1);
    expect(filterContracts(CONTRACTS, { tier: "Special", query: "launderer" })).toHaveLength(0);
  });
});
