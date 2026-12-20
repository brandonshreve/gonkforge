import { describe, expect, it } from "vitest";
import { nextPlannerMark, plannerMarkOf } from "./plannerMark";

describe("planner mark cycle", () => {
  it("goes silhouette, then Scourgedex, then base, then reset", () => {
    expect(plannerMarkOf(false, 0)).toBe("empty");
    expect(nextPlannerMark(false, 0)).toEqual({ inDex: true, count: 0 });
    expect(plannerMarkOf(true, 0)).toBe("dex");
    expect(nextPlannerMark(true, 0)).toEqual({ inDex: true, count: 1 });
    expect(plannerMarkOf(true, 1)).toBe("base");
    expect(nextPlannerMark(true, 1)).toEqual({ inDex: false, count: 0 });
  });

  it("resets from any state when asked, including leftover base counts", () => {
    expect(nextPlannerMark(true, 0, true)).toEqual({ inDex: false, count: 0 });
    expect(nextPlannerMark(false, 3, true)).toEqual({ inDex: false, count: 0 });
    expect(plannerMarkOf(false, 2)).toBe("base");
    expect(nextPlannerMark(false, 2)).toEqual({ inDex: false, count: 0 });
  });
});
