import type { TabId } from "./types";

export type NavIcon =
  | "fusion"
  | "planner"
  | "tracker"
  | "optimizer"
  | "credits"
  | "chips"
  | "nova"
  | "scourge"
  | "traits"
  | "rebirth"
  | "reputation"
  | "patches";

export interface NavItem {
  id: TabId;
  label: string;
  icon: NavIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Planner & Tracking",
    items: [
      { id: "fusion", label: "Fusion Recipes", icon: "fusion" },
      { id: "planner", label: "Scourge Craft Planner", icon: "planner" },
      { id: "tracker", label: "Dex Tracker", icon: "tracker" },
      { id: "optimizer", label: "Rebirth Optimizer", icon: "optimizer" },
    ],
  },
  {
    label: "Strategy Guides",
    items: [
      { id: "credits", label: "Credit Farming", icon: "credits" },
      { id: "chips", label: "Upgrade Chips", icon: "chips" },
      { id: "nova", label: "Nova Crystals", icon: "nova" },
      { id: "scourge", label: "Scourge & Fusions", icon: "scourge" },
      { id: "traits", label: "Traits & Companions", icon: "traits" },
      { id: "rebirth", label: "Rebirth & Crafting", icon: "rebirth" },
      { id: "reputation", label: "Reputation System", icon: "reputation" },
      { id: "patches", label: "Patch Notes", icon: "patches" },
    ],
  },
];

export const PAGE_COPY: Record<TabId, { title: string; subtitle: string }> = {
  fusion: {
    title: "Fusion Recipes",
    subtitle: "All 28 fusion-only droids and the three ingredients each recipe needs.",
  },
  planner: {
    title: "Scourge Craft Planner",
    subtitle: "Mark your Scourgedex and base droids on one board, then get the optimal fusion crafts.",
  },
  tracker: {
    title: "Dex Tracker",
    subtitle: "Track all 101 droids across Droidex, Scourgedex, and Scourge on hand.",
  },
  optimizer: {
    title: "Rebirth Path Optimizer",
    subtitle: "Pick your path and rebirth, then keep the droids this horizon still needs and sell the ones that are finished.",
  },
  credits: {
    title: "Credit Farming",
    subtitle: "Base layout, bay filling, and companion setup for credit income.",
  },
  chips: {
    title: "Upgrade Chips",
    subtitle: "Chip sources, collection timing, and the cost of every upgrade step.",
  },
  nova: {
    title: "Nova Crystals",
    subtitle: "Where Nova comes from and the shop order that pays off first.",
  },
  scourge: {
    title: "Scourge & Fusions",
    subtitle: "Scourge Friday timing, fusion slot rules, and the last rare ingredients.",
  },
  traits: {
    title: "Traits & Companions",
    subtitle: "Which companion to equip and the trait rolls worth scanning for.",
  },
  rebirth: {
    title: "Rebirth & Crafting",
    subtitle: "Rebirth timing, Super Rebirth payouts, crafting speed, and a link to the path optimizer.",
  },
  reputation: {
    title: "Reputation System",
    subtitle: "Syndicate contracts, Standing, Boss B9's shop, and what carries through Rebirth.",
  },
  patches: {
    title: "Patch Notes",
    subtitle: "Every published Droid Tycoon update, from launch through the current patch.",
  },
};

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);
