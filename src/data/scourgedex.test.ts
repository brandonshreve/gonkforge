import { describe, expect, it } from "vitest";
import { BOOK } from "./book";
import { bookPages, droidsOnPage, FUSION_RELEVANT_SLUGS, SCOURGEDEX_PAGE_SIZE } from "./scourgedex";

const PAGE_ORDER = [
  [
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
  ],
  [
    "EG-58",
    "2BB",
    "A-LT",
    "R4",
    "R9",
    "ZRO-TEC",
    "B1 Security",
    "NAV-EX",
    "VECT-ARM",
    "HOV-R",
    "BTL-R",
    "SA-5",
    "Groundmech",
    "LO",
    "AMP Walker",
    "SEN-TRI",
    "OPTI-POD",
    "Gunrunner",
    "N-UL",
    "EGL",
    "KT",
  ],
  [
    "STRD-3",
    "BB",
    "R2",
    "R6",
    "TRAK-R",
    "ORB-WALKER",
    "UTIL-TEC",
    "SCRP-R",
    "MPH",
    "BI-BIT",
    "B1 Heavy",
    "B2 Super",
    "B2 Heavy",
    "STRIKE-ORB",
    "HAUL-R",
    "LNG-SHOT",
    "ARM-CORE",
    "OPT-AR",
    "LOM",
    "PROTO-ROLLER",
    "MECHA-DROID",
  ],
  [
    "MONO-WLKR",
    "RO-TOR",
    "FUS-3",
    "JO9-4MN",
    "PLNK",
    "BB9",
    "R7",
    "QIK-BIT",
    "HV-EE",
    "B2-RP",
    "CYCLO-GRAV",
    "OPTI-STRK",
    "ORB-XL",
    "TOR-Q",
    "PZ",
    "Snow Mouse",
    "RIC",
    "Loadlifter",
    "LEP",
    "RIC-1200",
    "RIV-3T",
  ],
  [
    "LUG-G",
    "LOW-MO",
    "DRFT-R",
    "Cyclens",
    "MO-TRAK",
    "TRI-TEK",
    "AXI-POD",
    "ECG",
    "MO-TRO",
    "SKM-MR",
    "IG",
    "KX",
    "SRV-O",
    "X-ONK",
    "AX-L",
    "TDA",
    "KL-NK",
  ],
] as const;

describe("scourgedex book layout", () => {
  it("keeps the in-game 7×3 page order and DT1 book indices", () => {
    for (const [index, names] of PAGE_ORDER.entries()) {
      expect(droidsOnPage(index + 1).map((droid) => droid.name)).toEqual([...names]);
    }
    expect(BOOK.slice(0, SCOURGEDEX_PAGE_SIZE).map((droid) => droid.name)).toEqual([...PAGE_ORDER[0]]);
    expect(bookPages().map((page) => page.length)).toEqual([21, 21, 21, 21, 17]);
    expect(BOOK.map((droid) => droid.slug)).toEqual(bookPages().flat().map((droid) => droid.slug));
    expect(BOOK.map((droid) => droid.name)).toEqual(PAGE_ORDER.flat());
  });

  it("marks the 66 fusion and ingredient droids as fusion-relevant", () => {
    expect(FUSION_RELEVANT_SLUGS.size).toBe(66);
    expect(FUSION_RELEVANT_SLUGS.has("ion-probe")).toBe(true);
    expect(FUSION_RELEVANT_SLUGS.has("mouse")).toBe(true);
    expect(FUSION_RELEVANT_SLUGS.has("r3")).toBe(false);
  });
});
