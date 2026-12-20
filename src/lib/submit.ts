export interface SubmitDexState {
  dexOwned: string[];
  inventory: Record<string, number>;
}

export function applySubmitToDex(
  dexOwned: string[],
  inventory: Record<string, number>,
  slug: string,
): SubmitDexState {
  const nextOwned = dexOwned.includes(slug) ? [...dexOwned] : [...dexOwned, slug];
  const nextInventory = { ...inventory };
  const count = nextInventory[slug] ?? 0;
  if (count <= 1) delete nextInventory[slug];
  else nextInventory[slug] = count - 1;
  return { dexOwned: nextOwned, inventory: nextInventory };
}
