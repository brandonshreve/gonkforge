import { describe, expect, it } from "vitest";
import { applySubmitToDex } from "./submit";

describe("applySubmitToDex", () => {
  it("marks the droid in the Scourgedex and decrements on-hand by 1", () => {
    expect(applySubmitToDex([], { pz: 2, gonk: 1 }, "pz")).toEqual({
      dexOwned: ["pz"],
      inventory: { pz: 1, gonk: 1 },
    });
  });

  it("clears the inventory entry when the last copy is submitted", () => {
    expect(applySubmitToDex(["gonk"], { "kl-nk": 1 }, "kl-nk")).toEqual({
      dexOwned: ["gonk", "kl-nk"],
      inventory: {},
    });
  });

  it("does not duplicate a slug that is already marked in the dex", () => {
    expect(applySubmitToDex(["pz"], { pz: 1 }, "pz")).toEqual({
      dexOwned: ["pz"],
      inventory: {},
    });
  });
});
