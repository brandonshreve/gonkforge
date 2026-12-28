export type Rarity = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic";
export type Role = "Worker" | "Astromech" | "Battle" | "Protocol";
export type RarityFilter = "All" | Rarity;
export type RoleFilter = "All" | Role;
export type BookType = "Regular" | "Fusion" | "Protocol";
export type DexKind = "Fusion" | "Ingredient";
export type DexKindFilter = "All" | DexKind;
export type PageFilter = "All" | "1" | "2" | "3" | "4" | "5";
export type TypeFilter = "All" | BookType;
export type StatusFilter = "All" | "missing-droidex" | "missing-scourgedex" | "on-hand";
export type TargetScope = "inventory" | "all";
export type PriorityTier = "Top Target" | "Worth Scanning" | "Skip — Farm Another";

export type TabId =
  | "fusion"
  | "tracker"
  | "planner"
  | "optimizer"
  | "credits"
  | "chips"
  | "nova"
  | "scourge"
  | "traits"
  | "rebirth"
  | "reputation"
  | "patches";

export interface IngredientRef {
  name: string;
  slug: string;
}

export interface Recipe {
  name: string;
  slug: string;
  rarity: Rarity;
  role: Role;
  ingredients: IngredientRef[];
}

export interface IngredientInfo {
  name: string;
  slug: string;
  rarity: Rarity;
}

export interface BookDroid {
  page: number;
  name: string;
  slug: string;
  rarity: Rarity;
  role: Role;
  type: BookType;
  hasPicture: boolean;
}

export interface DexDroid {
  name: string;
  slug: string;
  rarity: Rarity;
  kind: DexKind;
}
