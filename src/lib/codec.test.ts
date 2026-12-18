import { describe, expect, it } from "vitest";
import { BOOK } from "../data/book";
import { decodeProgress, encodeProgress } from "./codec";

const EMPTY_DX = ".".repeat(BOOK.length);
const EMPTY_SX = "0".repeat(BOOK.length);

describe("DT1 progress codec", () => {
  it("encodes an empty tracker as dots, zeros, and no hand counts", () => {
    expect(encodeProgress({}, [], {})).toBe(`DT1|${EMPTY_DX}|${EMPTY_SX}|`);
    expect(decodeProgress(`DT1|${EMPTY_DX}|${EMPTY_SX}|`)).toEqual({
      droidex: {},
      dexOwned: [],
      inventory: {},
    });
  });

  it("round-trips tiers, scourgedex checks, and base36 hand counts", () => {
    const droidex = { mouse: 0, "kl-nk": 7, gonk: 3 };
    const dexOwned = ["mouse", "pz", "kl-nk"];
    const inventory = { "a-lt": 2, "kl-nk": 36, mouse: 1 };
    const code = encodeProgress(droidex, dexOwned, inventory);
    expect(code.startsWith("DT1|")).toBe(true);
    expect(code.split("|")).toHaveLength(4);
    expect(code).toContain("2s.10");
    expect(decodeProgress(code)).toEqual({ droidex, dexOwned, inventory });
    expect(encodeProgress(droidex, dexOwned, inventory)).toBe(code);
  });

  it("trims surrounding space and rejects malformed codes", () => {
    const code = encodeProgress({ pit: 1 }, ["pit"], {});
    expect(decodeProgress(`  ${code}  `)).toEqual({ droidex: { pit: 1 }, dexOwned: ["pit"], inventory: {} });
    expect(decodeProgress("nope")).toBeNull();
    expect(decodeProgress(`DT2|${EMPTY_DX}|${EMPTY_SX}|`)).toBeNull();
    expect(decodeProgress(`DT1|${EMPTY_DX.slice(1)}|${EMPTY_SX}|`)).toBeNull();
    const badTier = `8${EMPTY_DX.slice(1)}`;
    expect(decodeProgress(`DT1|${badTier}|${EMPTY_SX}|`)).toBeNull();
    const badDex = `2${EMPTY_SX.slice(1)}`;
    expect(decodeProgress(`DT1|${EMPTY_DX}|${badDex}|`)).toBeNull();
    expect(decodeProgress(`DT1|${EMPTY_DX}|${EMPTY_SX}|zz`)).toBeNull();
    expect(decodeProgress(`DT1|${EMPTY_DX}|${EMPTY_SX}|0.0`)).toBeNull();
    expect(decodeProgress(`DT1|${EMPTY_DX}|${EMPTY_SX}|2t.1`)).toBeNull();
  });
});
