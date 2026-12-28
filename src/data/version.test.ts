import { describe, expect, it } from "vitest";
import { DATA_CHECKED_ON, DATA_SOURCES, DATA_VERSION_SUMMARY, MAX_REBIRTH, TRACKED_GAME_VERSION } from "./version";

describe("dashboard data version", () => {
  it("records the latest tracked patch and community sources", () => {
    expect(TRACKED_GAME_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(DATA_CHECKED_ON).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    expect(MAX_REBIRTH).toBe(55);
    expect(DATA_SOURCES.map((source) => source.name)).toEqual(["Droidex", "DroidIndex", "Droid Tycoon Helper"]);
    expect(DATA_VERSION_SUMMARY).toContain(`v${TRACKED_GAME_VERSION}`);
    expect(DATA_VERSION_SUMMARY).toContain(`RB ${MAX_REBIRTH}`);
  });
});
