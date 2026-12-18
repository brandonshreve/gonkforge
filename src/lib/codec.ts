import { BOOK, TIER_CODE } from "../data/book";

export interface ProgressState {
  droidex: Record<string, number>;
  dexOwned: string[];
  inventory: Record<string, number>;
}

export function encodeProgress(droidex: Record<string, number>, dexOwned: string[], inventory: Record<string, number>): string {
  let droidexCode = "";
  let scourgeCode = "";
  const hand: string[] = [];
  BOOK.forEach((droid, index) => {
    const tier = droidex[droid.slug];
    droidexCode += tier === undefined ? "." : (TIER_CODE[tier] ?? "0");
    scourgeCode += dexOwned.includes(droid.slug) ? "1" : "0";
    const count = inventory[droid.slug] ?? 0;
    if (count > 0) hand.push(`${index.toString(36)}.${count.toString(36)}`);
  });
  return `DT1|${droidexCode}|${scourgeCode}|${hand.join(",")}`;
}

export function decodeProgress(code: string): ProgressState | null {
  const parts = code.trim().split("|");
  if (parts.length !== 4 || parts[0] !== "DT1") return null;
  const droidexCode = parts[1];
  const scourgeCode = parts[2];
  if (droidexCode.length !== BOOK.length || scourgeCode.length !== BOOK.length) return null;

  const droidex: Record<string, number> = {};
  const dexOwned: string[] = [];
  const inventory: Record<string, number> = {};
  for (let index = 0; index < BOOK.length; index++) {
    const tierChar = droidexCode[index];
    if (tierChar !== ".") {
      const tier = TIER_CODE.indexOf(tierChar);
      if (tier < 0) return null;
      droidex[BOOK[index].slug] = tier;
    }
    const scourgeChar = scourgeCode[index];
    if (scourgeChar === "1") dexOwned.push(BOOK[index].slug);
    else if (scourgeChar !== "0") return null;
  }

  if (parts[3] !== "") {
    const entries = parts[3].split(",");
    for (const entry of entries) {
      const match = entry.match(/^([0-9a-z]+)\.([0-9a-z]+)$/);
      if (!match) return null;
      const index = parseInt(match[1], 36);
      const count = parseInt(match[2], 36);
      if (!(index >= 0 && index < BOOK.length) || !(count > 0)) return null;
      inventory[BOOK[index].slug] = count;
    }
  }

  return { droidex, dexOwned, inventory };
}
