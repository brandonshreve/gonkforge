import { describe, expect, it } from "vitest";
import { BOOK } from "./book";
import { bookPages, droidsOnPage, FUSION_RELEVANT_SLUGS, SCOURGEDEX_PAGE_SIZE } from "./scourgedex";

const PAGE_ONE = [
  "Mouse",
  "Pit",
  "Gonk",
  "ION Probe",
  "CB",
  "R3",
  "R5",
  "R8",
  "Quad Sentry",
  "Imperial Probe",
  "B1 Battle",
  "DRK-1 Probe",
  "ID10",
  "LFT-3R",
  "BDX Explorer",
  "ARG",
  "Senate Hovercam",
  "B-U4D",
  "BAL-CORE",
  "ROLL-R",
  "WHL-EX",
];

describe("scourgedex book layout", () => {
  it("keeps the in-game 7×3 page order and DT1 book indices", () => {
    expect(droidsOnPage(1).map((droid) => droid.name)).toEqual(PAGE_ONE);
    expect(BOOK.slice(0, SCOURGEDEX_PAGE_SIZE).map((droid) => droid.name)).toEqual(PAGE_ONE);
    expect(bookPages().map((page) => page.length)).toEqual([21, 21, 21, 21, 17]);
    expect(BOOK.map((droid) => droid.slug)).toEqual(bookPages().flat().map((droid) => droid.slug));
  });

  it("marks the 66 fusion and ingredient droids as fusion-relevant", () => {
    expect(FUSION_RELEVANT_SLUGS.size).toBe(66);
    expect(FUSION_RELEVANT_SLUGS.has("ion-probe")).toBe(true);
    expect(FUSION_RELEVANT_SLUGS.has("mouse")).toBe(true);
    expect(FUSION_RELEVANT_SLUGS.has("r3")).toBe(false);
  });
});
