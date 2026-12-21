import { describe, expect, it } from "vitest";
import { BOOK_BY_SLUG } from "./lookups";
import {
  PATH_IDS,
  REBIRTH_CREDITS,
  REBIRTH_PATHS,
  REBIRTH_REQUIREMENT_TIERS,
  REBIRTH_UNLOCKS,
} from "./rebirthPaths";

describe("rebirth path dataset", () => {
  it("has 6 paths × 50 rebirths with 3 requirements each", () => {
    expect(PATH_IDS).toEqual([1, 2, 3, 4, 5, 6]);
    expect(REBIRTH_CREDITS).toHaveLength(50);
    expect(REBIRTH_UNLOCKS).toHaveLength(50);
    let rows = 0;
    for (const path of PATH_IDS) {
      expect(REBIRTH_PATHS[path]).toHaveLength(50);
      for (const [index, row] of REBIRTH_PATHS[path].entries()) {
        expect(row.rebirth).toBe(index + 1);
        expect(row.droids).toHaveLength(3);
        expect(row.credits).toBe(REBIRTH_CREDITS[index]);
        expect(row.unlocks).toBe(REBIRTH_UNLOCKS[index]);
        rows += 1;
        for (const requirement of row.droids) {
          expect(BOOK_BY_SLUG[requirement.slug], `${requirement.slug} missing from BOOK`).toBeTruthy();
          expect(REBIRTH_REQUIREMENT_TIERS).toContain(requirement.tier);
        }
      }
    }
    expect(rows).toBe(300);
  });

  it("keeps credit costs identical across paths and records the two disputed cells", () => {
    for (const path of PATH_IDS) {
      expect(REBIRTH_PATHS[path].map((row) => row.credits)).toEqual([...REBIRTH_CREDITS]);
    }
    expect(REBIRTH_PATHS[2][16]?.disputed).toMatch(/R7/);
    expect(REBIRTH_PATHS[2][16]?.droids[2]).toEqual({ slug: "r7", tier: "Diamond" });
    expect(REBIRTH_PATHS[6][18]?.disputed).toMatch(/Gold/);
    expect(REBIRTH_PATHS[6][18]?.droids[1]).toEqual({ slug: "proto-roller", tier: "Gold" });
  });

  it("matches the verified Path 5 and Path 6 highlight rows", () => {
    expect(REBIRTH_PATHS[5][9]?.droids).toEqual([
      { slug: "imperial-probe", tier: "Beskar" },
      { slug: "groundmech", tier: "Default" },
      { slug: "trak-r", tier: "Default" },
    ]);
    expect(REBIRTH_PATHS[6][0]?.droids.map((droid) => droid.slug)).toEqual(["gonk", "id10", "mouse"]);
    expect(REBIRTH_PATHS[6][4]?.droids[0]).toEqual({ slug: "gonk", tier: "Gold" });
    expect(REBIRTH_PATHS[6][8]?.droids[1]).toEqual({ slug: "gonk", tier: "Diamond" });
    expect(REBIRTH_PATHS[6][11]?.droids[0]).toEqual({ slug: "gonk", tier: "Rainbow" });
    expect(REBIRTH_PATHS[6][20]?.droids[1]).toEqual({ slug: "gonk", tier: "Beskar" });
    expect(REBIRTH_PATHS[6][35]?.droids[1]).toEqual({ slug: "gonk", tier: "Kyber" });
  });

  it("shares Path 3 and Path 4 requirements at RB 2 and RB 4–13", () => {
    for (const rebirth of [2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
      const left = [...REBIRTH_PATHS[3][rebirth - 1]!.droids].sort((a, b) => a.slug.localeCompare(b.slug));
      const right = [...REBIRTH_PATHS[4][rebirth - 1]!.droids].sort((a, b) => a.slug.localeCompare(b.slug));
      expect(left).toEqual(right);
    }
  });
});
