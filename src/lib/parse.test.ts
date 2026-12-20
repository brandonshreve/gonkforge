import { describe, expect, it } from "vitest";
import { parseDroidList } from "./parse";

describe("parseDroidList", () => {
  it("reads counts like 2x A-LT without treating 2BB as two BBs", () => {
    expect(parseDroidList("2x A-LT").counts).toEqual({ "a-lt": 2 });
    expect(parseDroidList("2BB").counts).toEqual({ "2bb": 1 });
    expect(parseDroidList("2 BB").counts).toEqual({ "2bb": 1 });
    expect(parseDroidList("2x BB").counts).toEqual({ bb: 2 });
    expect(parseDroidList("BB x2").counts).toEqual({ bb: 2 });
    expect(parseDroidList("BB 2").counts).toEqual({ bb: 2 });
    expect(parseDroidList("2BB, 2x A-LT").counts).toEqual({ "2bb": 1, "a-lt": 2 });
  });

  it("splits lists on commas, and, and newlines, and keeps multi-word names", () => {
    const parsed = parseDroidList("2x A-LT, PZ, MPH and Senate Hovercam\nImperial Probe");
    expect(parsed.counts).toEqual({
      "a-lt": 2,
      pz: 1,
      mph: 1,
      "senate-hovercam": 1,
      "imperial-probe": 1,
    });
    expect(parsed.unknown).toEqual([]);
    expect(parsed.fusionOnly).toEqual([]);
  });

  it("matches space-separated names and inline counts", () => {
    expect(parseDroidList("Mouse Pit Gonk").counts).toEqual({ mouse: 1, pit: 1, gonk: 1 });
    expect(parseDroidList("3 Mouse 2 Pit").counts).toEqual({ mouse: 3, pit: 2 });
    expect(parseDroidList("2 Senate Hovercam").counts).toEqual({ "senate-hovercam": 2 });
    expect(parseDroidList("2xMouse").counts).toEqual({ mouse: 2 });
  });

  it("accepts aliases and ignores the word scourge", () => {
    expect(parseDroidList("J094MN").counts).toEqual({ "jo9-4mn": 1 });
    expect(parseDroidList("JO9-4MN").counts).toEqual({ "jo9-4mn": 1 });
    expect(parseDroidList("id").counts).toEqual({ id10: 1 });
    expect(parseDroidList("ID-10").counts).toEqual({ id10: 1 });
    expect(parseDroidList("scourged 2x A-LT").counts).toEqual({ "a-lt": 2 });
  });

  it("skips fusion droids in an inventory paste and reports unknown words", () => {
    const parsed = parseDroidList("KL-NK, Mouse, NotADroid");
    expect(parsed.counts).toEqual({ mouse: 1 });
    expect(parsed.fusionOnly).toEqual(["KL-NK"]);
    expect(parsed.unknown).toEqual(["NotADroid"]);
    expect(parsed.bookOnly).toEqual([]);
  });

  it("recognizes book droids that are neither ingredients nor fusions", () => {
    const parsed = parseDroidList("R3, DRK-1 Probe, Mouse");
    expect(parsed.counts).toEqual({ mouse: 1 });
    expect(parsed.fusionOnly).toEqual([]);
    expect(parsed.bookOnly).toEqual(["R3", "DRK-1 Probe"]);
    expect(parsed.unknown).toEqual([]);
  });

  it("reports an empty paste as nothing found", () => {
    const parsed = parseDroidList("   ");
    expect(parsed.counts).toEqual({});
    expect(parsed.unknown).toEqual([]);
    expect(parsed.fusionOnly).toEqual([]);
    expect(parsed.bookOnly).toEqual([]);
  });
});
