import { describe, expect, it } from "vitest";
import {
  GAME_PATCHES,
  filterPatches,
  latestNumberedPatch,
  normalizePatchVersion,
  trackedPatchIsCurrent,
} from "./patches";
import { TRACKED_GAME_VERSION } from "./version";

describe("patch notes", () => {
  it("lists every published patch newest first and matches the tracked version", () => {
    expect(GAME_PATCHES.length).toBeGreaterThan(50);
    expect(GAME_PATCHES.at(-1)?.version).toBe("Launch");
    expect(normalizePatchVersion(latestNumberedPatch().version)).toBe(TRACKED_GAME_VERSION);
    expect(trackedPatchIsCurrent()).toBe(true);

    const versions = GAME_PATCHES.map((patch) => patch.version);
    expect(new Set(versions).size).toBe(versions.length);

    for (let index = 1; index < GAME_PATCHES.length; index += 1) {
      expect(GAME_PATCHES[index - 1].sortKey > GAME_PATCHES[index].sortKey).toBe(true);
    }

    for (const patch of GAME_PATCHES) {
      expect(patch.title.length).toBeGreaterThan(0);
      expect(patch.date.length).toBeGreaterThan(0);
      expect(patch.source.length).toBeGreaterThan(0);
      expect(patch.changes.length).toBeGreaterThan(0);
    }
  });

  it("finds patches by version and by change text", () => {
    expect(filterPatches(GAME_PATCHES, "1.43.3", "All").map((patch) => patch.version)).toEqual(["1.43.3"]);
    expect(filterPatches(GAME_PATCHES, "1.26", "All").some((patch) => patch.version === "1.26.0")).toBe(true);
    expect(filterPatches(GAME_PATCHES, "super rebirth", "All").some((patch) => patch.version === "1.16")).toBe(true);
    expect(filterPatches(GAME_PATCHES, "", "Hotfixes").every((patch) => patch.kind === "hotfix")).toBe(true);
    expect(filterPatches(GAME_PATCHES, "no-such-patch", "All")).toEqual([]);
  });
});
