export const CONTRACT_TIERS = ["Easy", "Medium", "Hard", "Special"] as const;
export type ContractTier = (typeof CONTRACT_TIERS)[number];
export type ContractTierFilter = "All" | ContractTier;

export const STANDING_MIN = 50;
export const STANDING_MAX = 150;
export const STANDING_DEFAULT = 100;

export const REPUTATION_MAX_LEVEL = 50;
export const REPUTATION_MAX_XP = 230_735;
export const BOSS_B9_LEVEL = 40;
export const SPECIAL_CONTRACTS_LEVEL = 20;
export const SPECIAL_CONTRACTS_COST = 630;
export const UPGRADE_TOKEN_TOTAL = 126_480;
export const BOSS_B9_RECLAIM_CREDITS = 1_000_000;

export interface Contract {
  id: string;
  name: string;
  task: string;
  time: string;
  level: number;
  xp: number;
  tokens: number;
  tier: ContractTier;
}

export interface ShopUpgrade {
  name: string;
  perLevel: string;
  atMax: string;
  costs: number[];
  levelsNeeded: number[];
  totalTokens: number;
}

export interface ShopItem {
  name: string;
  tokens: number;
  level: number;
  effect: string;
}

export interface StandingTier {
  name: string;
  min: number;
  max: number;
  maxExclusive: boolean;
  pay: string;
}

export interface ReputationRank {
  name: string;
  level: number;
  totalXp: number;
}

export interface ReputationLevel {
  level: number;
  totalXp: number;
  xpToNext: number | null;
}

export interface LuckyPitOddsRow {
  rarity: string;
  odds: [string, string, string, string, string];
}

export const TIER_DEFINITIONS = [
  "Epic+ means Epic, Legendary or Mythic.",
  "Legendary+ means Legendary or Mythic.",
  "Diamond+ means Diamond, Rainbow, Beskar, Galactic, Stellar, Kyber or Scourge.",
  "Beskar+ means Beskar, Galactic, Stellar, Kyber or Scourge.",
  "Stellar+ means Stellar, Kyber or Scourge.",
] as const;

export const HOW_IT_WORKS = [
  "The system opened Saturday, December 19, 2026 at 1:00 PM PST (9:00 PM UTC). You don't need to rejoin.",
  "Go to the job board in the Lobby and accept one contract. Each slot changes after 30 minutes, or 60 minutes if it holds a Special.",
  "Finish the contract before its timer runs out. The timer only runs while you are in the game.",
  "Go back to the same slot on the job board to collect your pay. A finished contract never expires, but you can't start another until you collect it.",
  "The slot gets a new contract as soon as you collect, so you can accept the next one right away.",
  "Spend your Syndicate Tokens at Boss B9's shop.",
] as const;

export const BEST_PICKS = [
  "Easy to start: Credit Launderer pays 112 tokens for collecting 12 minutes of droid income. Credits already waiting on your droids should count, so accept it before you collect them.",
  "Good Hard picks: The Enforcer pays 480 tokens for one World Mission with 3 or more stars. Flight Risk pays 192 for any one Jetpack Trial.",
  "Highest pay: The Kingpin's Prize, High Flyer and Clean Sweep pay 4,000 tokens each. They are Special contracts for level 40 and up. The Kingpin's Prize takes your Mythic Stellar droid for good.",
  "Buy Special Contracts at level 20. It costs 630 tokens, and your next new contract is a Special.",
  "Usually skip Syndicate Associate. It pays 160 tokens for 400 hits on Hard. Crits and Echo Strike count as extra hits. It can still raise your Standing while you do it.",
] as const;

export const CONTRACT_GOTCHAS = [
  "Iconic droids don't count as Epic or better, or as Legendary or better. Since 1.43.3 Talent Scout doesn't take them either, whatever Trait they have.",
  "Kyber and Scourge count for Diamond+, Beskar+ and Stellar+ fusion contracts.",
  "Every Astromech station you own raises the Astromech Contractor count. With 3 stations, the Hard contract needs 18 missions.",
  "An Astromech Mission counts when you open its crates. Leave finished crates closed until you have accepted the contract.",
  "Droids and blueprints you hand in are gone for good.",
  "World Mission stars don't add up across missions. Each mission has to reach the star count by itself.",
  "Running out of time pays nothing, but it does not lower your Standing. With Contract Cancel, you can drop an active contract and roll a replacement. You lose your progress on that contract.",
] as const;

export const SPECIAL_SPAWN_NOTES = [
  "Each new contract has a 4% chance to be a Special from level 20, 5% from level 30 and 6% from level 40.",
  "After 6 hours in the game without one, the next new contract is a Special.",
  "Only one Special can be on your board at a time.",
] as const;

export const CONTRACTS: Contract[] = [
  { id: "easy-supplier", name: "The Supplier", task: "Hand in 2 Rare droids", time: "15 min", level: 1, xp: 20, tokens: 32, tier: "Easy" },
  { id: "easy-collector", name: "The Collector", task: "Hand in 2 Gold droids", time: "15 min", level: 10, xp: 35, tokens: 56, tier: "Easy" },
  { id: "easy-high-roller", name: "High Roller", task: "Place 8 blueprints on a depot", time: "15 min", level: 1, xp: 30, tokens: 48, tier: "Easy" },
  { id: "easy-conveyor", name: "Conveyor Hunter", task: "Hand in 2 Epic+ blueprints", time: "15 min", level: 10, xp: 45, tokens: 72, tier: "Easy" },
  { id: "easy-salvage", name: "Salvage Expert", task: "Collect 5 minutes of your Upgrade Chip production (at least 100)", time: "15 min", level: 1, xp: 40, tokens: 64, tier: "Easy" },
  { id: "easy-regular", name: "The Regular", task: "Complete 2 cantina requests", time: "15 min", level: 1, xp: 50, tokens: 80, tier: "Easy" },
  { id: "easy-astromech", name: "Astromech Contractor", task: "Complete 1 astromech mission per unlocked station", time: "15 min", level: 1, xp: 25, tokens: 40, tier: "Easy" },
  { id: "easy-launderer", name: "Credit Launderer", task: "Collect 12 minutes of droid income", time: "15 min", level: 1, xp: 70, tokens: 112, tier: "Easy" },
  { id: "easy-associate", name: "Syndicate Associate", task: "Hit other players' crafting depots 50 times", time: "15 min", level: 1, xp: 20, tokens: 32, tier: "Easy" },
  { id: "easy-scavenger", name: "The Scavenger", task: "Open 20 world crates of any tier", time: "15 min", level: 1, xp: 70, tokens: 112, tier: "Easy" },
  { id: "easy-fixer", name: "The Fixer", task: "Fuse 1 Epic+ droid", time: "15 min", level: 1, xp: 60, tokens: 96, tier: "Easy" },
  { id: "easy-alchemist", name: "The Alchemist", task: "Fuse 1 Diamond+ droid", time: "15 min", level: 1, xp: 80, tokens: 128, tier: "Easy" },
  { id: "easy-mechanic", name: "The Mechanic", task: "Upgrade droids 3 times", time: "15 min", level: 1, xp: 25, tokens: 40, tier: "Easy" },
  { id: "easy-overhaul", name: "The Overhaul", task: "Upgrade a droid to Rainbow or better", time: "15 min", level: 10, xp: 40, tokens: 64, tier: "Easy" },
  { id: "easy-crystal-run", name: "Crystal Run", task: "Roll a Kyber color at Huyang", time: "15 min", level: 1, xp: 40, tokens: 64, tier: "Easy" },
  { id: "easy-talent-scout", name: "Talent Scout", task: "Hand in a droid with a Gold or better Trait", time: "15 min", level: 1, xp: 35, tokens: 56, tier: "Easy" },

  { id: "medium-supplier", name: "The Supplier", task: "Hand in 4 Rare droids", time: "30 min", level: 1, xp: 40, tokens: 64, tier: "Medium" },
  { id: "medium-collector", name: "The Collector", task: "Hand in 2 Diamond droids", time: "30 min", level: 10, xp: 80, tokens: 128, tier: "Medium" },
  { id: "medium-high-roller", name: "High Roller", task: "Place 4 Epic+ blueprints on a depot", time: "30 min", level: 10, xp: 100, tokens: 160, tier: "Medium" },
  { id: "medium-conveyor", name: "Conveyor Hunter", task: "Hand in 3 Legendary+ blueprints", time: "30 min", level: 10, xp: 120, tokens: 192, tier: "Medium" },
  { id: "medium-salvage", name: "Salvage Expert", task: "Collect 12 minutes of your Upgrade Chip production (at least 300)", time: "30 min", level: 1, xp: 100, tokens: 160, tier: "Medium" },
  { id: "medium-regular", name: "The Regular", task: "Complete 5 cantina requests", time: "30 min", level: 1, xp: 120, tokens: 192, tier: "Medium" },
  { id: "medium-astromech", name: "Astromech Contractor", task: "Complete 3 astromech missions per unlocked station", time: "30 min", level: 1, xp: 70, tokens: 112, tier: "Medium" },
  { id: "medium-launderer", name: "Credit Launderer", task: "Collect 25 minutes of droid income", time: "30 min", level: 1, xp: 150, tokens: 240, tier: "Medium" },
  { id: "medium-associate", name: "Syndicate Associate", task: "Hit other players' crafting depots 150 times", time: "30 min", level: 1, xp: 50, tokens: 80, tier: "Medium" },
  { id: "medium-scavenger", name: "The Scavenger", task: "Open 10 Gold or better world crates", time: "30 min", level: 10, xp: 140, tokens: 224, tier: "Medium" },
  { id: "medium-fixer", name: "The Fixer", task: "Fuse 1 Legendary+ droid", time: "30 min", level: 10, xp: 150, tokens: 240, tier: "Medium" },
  { id: "medium-alchemist", name: "The Alchemist", task: "Fuse 1 Beskar+ droid", time: "30 min", level: 20, xp: 200, tokens: 320, tier: "Medium" },
  { id: "medium-mechanic", name: "The Mechanic", task: "Upgrade droids 6 times", time: "30 min", level: 1, xp: 50, tokens: 80, tier: "Medium" },
  { id: "medium-overhaul", name: "The Overhaul", task: "Upgrade a droid to Galactic or better", time: "30 min", level: 20, xp: 110, tokens: 176, tier: "Medium" },
  { id: "medium-crystal-run", name: "Crystal Run", task: "Roll Blue Kyber or better at Huyang", time: "30 min", level: 10, xp: 80, tokens: 128, tier: "Medium" },
  { id: "medium-talent-scout", name: "Talent Scout", task: "Hand in a droid with a Diamond or better Trait", time: "30 min", level: 10, xp: 70, tokens: 112, tier: "Medium" },

  { id: "hard-supplier", name: "The Supplier", task: "Hand in 5 Epic+ droids", time: "1 hr", level: 10, xp: 120, tokens: 192, tier: "Hard" },
  { id: "hard-collector-rainbow", name: "The Collector", task: "Hand in 5 Rainbow droids", time: "1 hr", level: 20, xp: 220, tokens: 352, tier: "Hard" },
  { id: "hard-collector-beskar", name: "The Collector", task: "Hand in 4 Beskar droids", time: "1 hr", level: 30, xp: 320, tokens: 512, tier: "Hard" },
  { id: "hard-collector-galactic", name: "The Collector", task: "Hand in 3 Galactic droids", time: "1 hr", level: 40, xp: 420, tokens: 672, tier: "Hard" },
  { id: "hard-high-roller", name: "High Roller", task: "Place 4 Legendary+ blueprints on a depot", time: "1 hr", level: 20, xp: 320, tokens: 512, tier: "Hard" },
  { id: "hard-conveyor", name: "Conveyor Hunter", task: "Hand in 2 Mythic blueprints", time: "1 hr", level: 30, xp: 400, tokens: 640, tier: "Hard" },
  { id: "hard-salvage", name: "Salvage Expert", task: "Collect 25 minutes of your Upgrade Chip production (at least 750)", time: "1 hr", level: 1, xp: 200, tokens: 320, tier: "Hard" },
  { id: "hard-enforcer", name: "The Enforcer", task: "Earn 3 or more stars in 1 world mission", time: "1 hr", level: 1, xp: 300, tokens: 480, tier: "Hard" },
  { id: "hard-regular", name: "The Regular", task: "Complete 10 cantina requests", time: "1 hr", level: 1, xp: 260, tokens: 416, tier: "Hard" },
  { id: "hard-astromech", name: "Astromech Contractor", task: "Complete 6 astromech missions per unlocked station", time: "1 hr", level: 1, xp: 200, tokens: 320, tier: "Hard" },
  { id: "hard-launderer", name: "Credit Launderer", task: "Collect 50 minutes of droid income", time: "1 hr", level: 1, xp: 300, tokens: 480, tier: "Hard" },
  { id: "hard-associate", name: "Syndicate Associate", task: "Hit other players' crafting depots 400 times", time: "1 hr", level: 1, xp: 100, tokens: 160, tier: "Hard" },
  { id: "hard-scavenger", name: "The Scavenger", task: "Open 3 Rainbow world crates", time: "1 hr", level: 20, xp: 330, tokens: 528, tier: "Hard" },
  { id: "hard-flight-risk", name: "Flight Risk", task: "Complete any 1 Jetpack Trial", time: "1 hr", level: 1, xp: 120, tokens: 192, tier: "Hard" },
  { id: "hard-fixer", name: "The Fixer", task: "Fuse 1 Mythic droid", time: "1 hr", level: 30, xp: 400, tokens: 640, tier: "Hard" },
  { id: "hard-alchemist", name: "The Alchemist", task: "Fuse 1 Stellar+ droid", time: "1 hr", level: 40, xp: 500, tokens: 800, tier: "Hard" },
  { id: "hard-mechanic", name: "The Mechanic", task: "Upgrade droids 9 times", time: "1 hr", level: 1, xp: 80, tokens: 128, tier: "Hard" },
  { id: "hard-overhaul", name: "The Overhaul", task: "Upgrade a droid to Kyber or better", time: "1 hr", level: 30, xp: 220, tokens: 352, tier: "Hard" },
  { id: "hard-crystal-run", name: "Crystal Run", task: "Roll Purple Kyber or better at Huyang", time: "1 hr", level: 20, xp: 160, tokens: 256, tier: "Hard" },
  { id: "hard-talent-scout", name: "Talent Scout", task: "Hand in a droid with a Rainbow or better Trait", time: "1 hr", level: 20, xp: 150, tokens: 240, tier: "Hard" },

  { id: "special-big-score", name: "The Big Score", task: "Hand in 10 Legendary+ blueprints", time: "1.5 hr", level: 20, xp: 450, tokens: 720, tier: "Special" },
  { id: "special-supply-run", name: "Syndicate Supply Run", task: "Hand in 3 Epic+ Worker, 3 Epic+ Battle and 3 Epic+ Astromech droids", time: "1.5 hr", level: 20, xp: 400, tokens: 640, tier: "Special" },
  { id: "special-golden", name: "Golden Opportunity", task: "Hand in 3 Legendary+ Beskar droids", time: "1.5 hr", level: 30, xp: 550, tokens: 880, tier: "Special" },
  { id: "special-finest", name: "The Syndicate's Finest", task: "Hand in 3 Rainbow droids and 2 Legendary+ blueprints, and place 10 blueprints on a depot", time: "1.5 hr", level: 30, xp: 700, tokens: 1_120, tier: "Special" },
  { id: "special-marathon", name: "The Marathon", task: "Earn 1 or more stars in 2 world missions and complete 5 cantina requests", time: "2 hr", level: 20, xp: 700, tokens: 1_120, tier: "Special" },
  { id: "special-crown", name: "The Crown Jewel", task: "Hand in 2 Legendary+ Stellar droids", time: "1.5 hr", level: 40, xp: 800, tokens: 1_280, tier: "Special" },
  { id: "special-masterpiece", name: "The Masterpiece", task: "Create 2 Fusion Droids (Fusion-only droids)", time: "1.5 hr", level: 20, xp: 900, tokens: 1_440, tier: "Special" },
  { id: "special-kingpin", name: "The Kingpin's Prize", task: "Hand in 1 Mythic Stellar droid", time: "1.5 hr", level: 40, xp: 2_500, tokens: 4_000, tier: "Special" },
  { id: "special-clean-sweep", name: "Clean Sweep", task: "Earn 3 or more stars in 2 world missions", time: "2 hr", level: 40, xp: 2_500, tokens: 4_000, tier: "Special" },
  { id: "special-cantina", name: "Cantina Takeover", task: "Complete 25 cantina requests", time: "2 hr", level: 40, xp: 2_000, tokens: 3_200, tier: "Special" },
  { id: "special-forge", name: "Galactic Forge", task: "Fuse 3 Stellar+ droids", time: "2 hr", level: 40, xp: 2_200, tokens: 3_520, tier: "Special" },
  { id: "special-high-flyer", name: "High Flyer", task: "Complete the Yellow and Orange Jetpack Trials", time: "2 hr", level: 40, xp: 2_500, tokens: 4_000, tier: "Special" },
];

export const SHOP_UPGRADES: ShopUpgrade[] = [
  {
    name: "Brass Pickaxe",
    perLevel: "+2 pickaxe levels",
    atMax: "+12 pickaxe levels",
    costs: [310, 630, 1_000, 1_500, 2_130, 3_750],
    levelsNeeded: [1, 10, 20, 20, 30, 43],
    totalTokens: 9_320,
  },
  {
    name: "Cantina Cut",
    perLevel: "+10% Credits, Upgrade Chips and Kyber Crystals from the Cantina",
    atMax: "+50%",
    costs: [380, 750, 1_250, 1_880, 3_630],
    levelsNeeded: [1, 10, 20, 30, 41],
    totalTokens: 7_890,
  },
  {
    name: "Cheaper Chips",
    perLevel: "Droid upgrades cost 4% fewer Upgrade Chips",
    atMax: "20% fewer",
    costs: [750, 1_250, 2_000, 3_000, 5_500],
    levelsNeeded: [1, 10, 20, 30, 42],
    totalTokens: 12_500,
  },
  {
    name: "Feelin' Lucky",
    perLevel: "Better Lucky Pit odds",
    atMax: "See the odds table",
    costs: [2_500, 3_750, 5_000, 9_000],
    levelsNeeded: [10, 20, 30, 44],
    totalTokens: 20_250,
  },
  {
    name: "Contract Specialist",
    perLevel: "+5% chance that a contract pays double tokens",
    atMax: "25% chance",
    costs: [1_250, 2_250, 3_380, 4_750, 8_130],
    levelsNeeded: [20, 20, 30, 30, 46],
    totalTokens: 19_760,
  },
  {
    name: "Second Chances",
    perLevel: "+1 Lucky Pit try every 22 hours",
    atMax: "4 tries",
    costs: [5_000, 9_750, 14_630],
    levelsNeeded: [30, 48, 50],
    totalTokens: 29_380,
  },
  {
    name: "Contract Cancel",
    perLevel: "Cancel one more contract each day",
    atMax: "3 cancels per day",
    costs: [1_880, 3_750, 6_250],
    levelsNeeded: [10, 25, 40],
    totalTokens: 11_880,
  },
  {
    name: "More Nova Crates",
    perLevel: "Earn one more Nova Crate each day",
    atMax: "6 crates per day",
    costs: [2_500, 5_000, 8_000],
    levelsNeeded: [10, 20, 30],
    totalTokens: 15_500,
  },
];

export const LUCKY_PIT_ODDS: LuckyPitOddsRow[] = [
  { rarity: "Common", odds: ["32%", "42%", "52%", "62%", "72%"] },
  { rarity: "Rare", odds: ["16%", "24%", "32%", "40%", "48%"] },
  { rarity: "Epic", odds: ["8%", "13%", "18%", "23%", "28%"] },
  { rarity: "Legendary", odds: ["4%", "7%", "10%", "13%", "16%"] },
  { rarity: "Mythic", odds: ["2%", "3%", "4%", "5%", "6%"] },
];

export const SHOP_ITEMS: ShopItem[] = [
  { name: "Special Contracts", tokens: 630, level: 20, effect: "One-time purchase. Adds Special contracts to your board, and your next new contract is a Special." },
  { name: "Credit Boost", tokens: 4_000, level: 30, effect: "2× droid Credits for 30 minutes. It multiplies with your other Credit boosts." },
  { name: "Crafting Boost", tokens: 4_000, level: 40, effect: "Faster depot crafting and stronger pickaxe hits for 15 minutes." },
  { name: "Rush Token", tokens: 1_000, level: 20, effect: "Finishes one running Astromech Mission." },
  { name: "Rebirth Blueprint", tokens: 10_000, level: 30, effect: "A random blueprint your current Rebirth still needs, with a 60-second shield." },
  { name: "Syndicate Elite paint", tokens: 5_000, level: 10, effect: "Base paint." },
  { name: "Syndicate Leader paint", tokens: 15_000, level: 30, effect: "Base paint. Buy Syndicate Elite first." },
  { name: "Syndicate High Command paint", tokens: 40_000, level: 50, effect: "Base paint. Buy Syndicate Leader first." },
  { name: "Syndicate FX critical hit effect", tokens: 20_000, level: 20, effect: "Critical hit effect." },
];

export const STANDING_TIERS: StandingTier[] = [
  { name: "Notorious", min: 50, max: 70, maxExclusive: true, pay: "50% to under 70%" },
  { name: "Suspect", min: 70, max: 95, maxExclusive: true, pay: "70% to under 95%" },
  { name: "Neutral", min: 95, max: 105, maxExclusive: true, pay: "95% to under 105%" },
  { name: "Respected", min: 105, max: 130, maxExclusive: true, pay: "105% to under 130%" },
  { name: "Honored", min: 130, max: 150, maxExclusive: false, pay: "130% to 150%" },
];

export const STANDING_NOTES = [
  "Standing multiplies the tokens and XP of every contract. At 120% Standing, Clean Sweep pays 4,800 tokens and 3,000 XP.",
  "Each hit on another player's depot or Scrap Station adds 0.025 points. 400 hits reach the weekly limit of 10 points. The week resets Sunday at 4:00 PM PST / 5:00 PM MST (Monday 00:00 UTC).",
  "From 100%, five full weeks reach 150%.",
  "Eliminating a player who did not attack you costs 5 points or more. Repeat eliminations within 30 minutes cost up to 3 times that, and eliminating the same player again within 10 minutes doubles it. One elimination can't cost more than 30 points.",
  "You lose nothing when you defend your own base, fight back, or fight while either player carries a blueprint.",
  "Below 100%, you get 5 points back for each hour in the game.",
] as const;

export const REPUTATION_RANKS: ReputationRank[] = [
  { name: "Outsider", level: 1, totalXp: 0 },
  { name: "Associate", level: 10, totalXp: 2_185 },
  { name: "Trusted", level: 20, totalXp: 6_935 },
  { name: "Made Man", level: 30, totalXp: 21_685 },
  { name: "Underboss", level: 40, totalXp: 60_735 },
  { name: "Max level", level: 50, totalXp: 230_735 },
];

export const REPUTATION_LEVELS: ReputationLevel[] = [
  { level: 1, totalXp: 0, xpToNext: 170 },
  { level: 2, totalXp: 170, xpToNext: 190 },
  { level: 3, totalXp: 360, xpToNext: 200 },
  { level: 4, totalXp: 560, xpToNext: 225 },
  { level: 5, totalXp: 785, xpToNext: 250 },
  { level: 6, totalXp: 1_035, xpToNext: 250 },
  { level: 7, totalXp: 1_285, xpToNext: 275 },
  { level: 8, totalXp: 1_560, xpToNext: 300 },
  { level: 9, totalXp: 1_860, xpToNext: 325 },
  { level: 10, totalXp: 2_185, xpToNext: 300 },
  { level: 11, totalXp: 2_485, xpToNext: 350 },
  { level: 12, totalXp: 2_835, xpToNext: 375 },
  { level: 13, totalXp: 3_210, xpToNext: 425 },
  { level: 14, totalXp: 3_635, xpToNext: 450 },
  { level: 15, totalXp: 4_085, xpToNext: 500 },
  { level: 16, totalXp: 4_585, xpToNext: 525 },
  { level: 17, totalXp: 5_110, xpToNext: 575 },
  { level: 18, totalXp: 5_685, xpToNext: 600 },
  { level: 19, totalXp: 6_285, xpToNext: 650 },
  { level: 20, totalXp: 6_935, xpToNext: 900 },
  { level: 21, totalXp: 7_835, xpToNext: 1_050 },
  { level: 22, totalXp: 8_885, xpToNext: 1_150 },
  { level: 23, totalXp: 10_035, xpToNext: 1_300 },
  { level: 24, totalXp: 11_335, xpToNext: 1_400 },
  { level: 25, totalXp: 12_735, xpToNext: 1_550 },
  { level: 26, totalXp: 14_285, xpToNext: 1_650 },
  { level: 27, totalXp: 15_935, xpToNext: 1_800 },
  { level: 28, totalXp: 17_735, xpToNext: 1_900 },
  { level: 29, totalXp: 19_635, xpToNext: 2_050 },
  { level: 30, totalXp: 21_685, xpToNext: 2_300 },
  { level: 31, totalXp: 23_985, xpToNext: 2_350 },
  { level: 32, totalXp: 26_335, xpToNext: 2_350 },
  { level: 33, totalXp: 28_685, xpToNext: 2_400 },
  { level: 34, totalXp: 31_085, xpToNext: 2_450 },
  { level: 35, totalXp: 33_535, xpToNext: 4_450 },
  { level: 36, totalXp: 37_985, xpToNext: 4_900 },
  { level: 37, totalXp: 42_885, xpToNext: 5_400 },
  { level: 38, totalXp: 48_285, xpToNext: 5_950 },
  { level: 39, totalXp: 54_235, xpToNext: 6_500 },
  { level: 40, totalXp: 60_735, xpToNext: 7_750 },
  { level: 41, totalXp: 68_485, xpToNext: 11_050 },
  { level: 42, totalXp: 79_535, xpToNext: 12_200 },
  { level: 43, totalXp: 91_735, xpToNext: 13_400 },
  { level: 44, totalXp: 105_135, xpToNext: 14_700 },
  { level: 45, totalXp: 119_835, xpToNext: 16_250 },
  { level: 46, totalXp: 136_085, xpToNext: 17_800 },
  { level: 47, totalXp: 153_885, xpToNext: 19_650 },
  { level: 48, totalXp: 173_535, xpToNext: 21_600 },
  { level: 49, totalXp: 195_135, xpToNext: 35_600 },
  { level: 50, totalXp: 230_735, xpToNext: null },
];

export const BOSS_B9_NOTES = [
  "Reach Reputation level 40, empty a companion slot and claim him from his own menu. He is free.",
  "If you have a droid your active contract needs, his menu shows the hand-in page first. Finish that contract to reach the claim.",
  "As your companion he doubles your Syndicate Tokens. XP is not doubled.",
  "He comes without a trait. Roll Family Business at the Trait Scanner, and the bonus stays on while he works in your base.",
] as const;

export const REBIRTH_NOTES = [
  "A Rebirth keeps all of your Syndicate progress.",
  "A Super Rebirth keeps your level, tokens, Standing, upgrades and active contract. It removes your droids, including Boss B9.",
  "After a Super Rebirth, buy Boss B9 back from the Iconic vendor for 1,000,000 Credits.",
] as const;

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

export function clampStanding(value: number): number {
  if (!Number.isFinite(value)) return STANDING_DEFAULT;
  return Math.min(STANDING_MAX, Math.max(STANDING_MIN, Math.round(value)));
}

export function standingTier(percent: number): StandingTier {
  const standing = clampStanding(percent);
  const match = STANDING_TIERS.find((tier) => standing >= tier.min && (tier.maxExclusive ? standing < tier.max : standing <= tier.max));
  return match ?? STANDING_TIERS[STANDING_TIERS.length - 1]!;
}

export function scalePayout(base: number, standingPercent: number, multiplier = 1): number {
  return Math.round(base * (clampStanding(standingPercent) / 100) * multiplier);
}

export function tokenPayout(tokens: number, standingPercent: number, bossB9: boolean): number {
  return scalePayout(tokens, standingPercent, bossB9 ? 2 : 1);
}

export function xpPayout(xp: number, standingPercent: number): number {
  return scalePayout(xp, standingPercent, 1);
}

export function upgradeTokenTotal(upgrades: readonly ShopUpgrade[] = SHOP_UPGRADES): number {
  return upgrades.reduce((sum, upgrade) => sum + upgrade.costs.reduce((levelSum, cost) => levelSum + cost, 0), 0);
}

export function matchesContract(contract: Contract, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  return [contract.name, contract.task, contract.tier, contract.time, String(contract.level)].some((value) => value.toLowerCase().includes(needle));
}

export function filterContracts(
  contracts: readonly Contract[],
  options: { tier: ContractTierFilter; query: string },
): Contract[] {
  return contracts.filter((contract) => (options.tier === "All" || contract.tier === options.tier) && matchesContract(contract, options.query));
}
