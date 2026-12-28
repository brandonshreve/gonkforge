export const GUIDE_TABS = ["credits", "chips", "nova", "scourge", "traits", "rebirth"] as const;

export type GuideTab = (typeof GUIDE_TABS)[number];

export type ColumnAlign = "start" | "end";

export type GuideBlock =
  | { type: "text"; text: string }
  | { type: "callout"; lead: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; columns: string[]; rows: string[][]; align?: ColumnAlign[] };

export interface GuideSection {
  heading: string;
  blocks: GuideBlock[];
}

export const GUIDES: Record<GuideTab, GuideSection[]> = {
  credits: [
    {
      heading: "Best base layout for credits",
      blocks: [
        {
          type: "text",
          text: "Put Scourge Prime and C-3PO in Credits Protocol slots in two different bays, since each triples its bay's income. Your best other Protocol droid takes the third bay.",
        },
        {
          type: "table",
          columns: ["Credits Protocol slot", "Droid", "Why"],
          rows: [
            [
              "Production or Firing Range (11 slots)",
              "Scourge Prime",
              "3× bay income. Every non-Iconic in its bay gets Hive Mind, and Scourge there get it doubled.",
            ],
            ["Shipyard (9 slots)", "C-3PO", "3× bay income, and the best home for Iconics."],
            [
              "The remaining bay",
              "KL-NK, else your best Protocol",
              "KL-NK's Protocol bonus is 1.25× that of any other Mythic Protocol droid, TDA included.",
            ],
          ],
        },
      ],
    },
    {
      heading: "Filling each bay",
      blocks: [
        {
          type: "list",
          items: [
            "Scourge Prime's bay: fill it with your highest-earning non-Iconics. Activated Kyber goes first (Red 4.8× > Yellow 4.2× > Purple 3.6× > Blue 3.25× > Green 3×), then Stellar, then your best Scourge in leftover slots. Kyber and Stellar get no Hive Mind outside this bay, and inside it each one also adds 1 to the Hive Mind count.",
            "C-3PO's Shipyard bay: park your Iconics here. Iconics never get Hive Mind, but they earn a share of your raw non-Iconic income, Hive Mind included: 25% for R2-D2 and C-3PO, 15% for the others.",
            "Put R2-D2 and CB-23 in the 5 Astromech mission slots. CB-23 needs a mission slot for its free Elphrona mission, and R2-D2's Double Crate Chance reaches every mission slot only while R2-D2 is in one. The 4 other Shipyard stations count as Worker slots for traits.",
            "Third bay: everything else. Scourge droids still get Hive Mind there.",
            "Role match (+10%) breaks ties after the bay rules above.",
            "Free Hive Mind padding: all 38 placements count, including the 6 Protocol slots and the Upgrade Chip Station. Lounges and companions don't, so never park Scourge droids there.",
          ],
        },
      ],
    },
    {
      heading: "Best credit-grinding companions",
      blocks: [
        {
          type: "callout",
          lead: "Top setup",
          text: "Buy the Second Companion Slot (250 Nova) and equip 2 activated Kyber TDA or KL-NK. Each gives a +2,400% Credit Multiplier. With the Rainbow-only Overclocked trait, which doubles the companion bonus, each gives +4,800%, for +9,600% combined.",
        },
        {
          type: "table",
          columns: ["Priority", "Setup", "Effect"],
          rows: [
            ["Best", "2× activated Kyber TDA/KL-NK with Overclocked", "+4,800% Credit Multiplier each, +9,600% combined"],
            ["Without Overclocked", "2× activated Kyber TDA/KL-NK", "+2,400% Credit Multiplier each"],
            ["Runner-up trait", "Passive Credits (Rainbow-only)", "25% Credits every 5 seconds while it is your companion"],
            ["Placed earners", "Credit Per Second Multiplier", "Up to +50% of that droid's credits per second at Rainbow"],
            ["Placed earners", "Offline Earnings", "Up to +10% total offline earnings at Rainbow"],
          ],
        },
        {
          type: "text",
          text: "Scan a Default copy before upgrading it. A normal droid's first scan costs 3× its blueprint cost and rerolls scale from that cost too, so a Stellar copy costs far more to scan. A Default Mouse's first scan is 2,850 credits; a Stellar Mouse's is 68,400.",
        },
      ],
    },
    {
      heading: "Putting a droid in an exact slot",
      blocks: [
        { type: "text", text: "Work auto-places a droid in the next open station, so swap instead of placing into an empty slot:" },
        {
          type: "list",
          items: [
            "Fill every empty slot first, even with cheap placeholder droids.",
            "Equip the droid you want to move as your companion, walk up to the exact station, and Swap it with the placeholder.",
            "Keep one Lounge slot open as a parking spot while shuffling, especially for Protocol droids (Protocol slots only swap with other Protocol droids) and Iconics.",
          ],
        },
      ],
    },
  ],
  chips: [
    {
      heading: "Fastest Upgrade Chip sources",
      blocks: [
        {
          type: "table",
          columns: ["Source", "Payout", "Notes"],
          rows: [
            [
              "Upgrade Chip Station",
              "Up to 70/min (Stellar Mythic) or 80/min (Kyber Mythic) per station",
              "120 Nova for the first station, 1,200 for the second. Put in your best non-Iconic.",
            ],
            ["BB-8 while collecting", "Doubles the station payout", "Equip BB-8 right before you collect."],
            ["World Mission crates", "200, 600, 800 or 2,000 chips, guaranteed", "Amount follows the mission level. Equip DJ R-3X to double mission progress."],
            ["CB-23 Elphrona mission", "120–480 chips, 231 average per run", "Free, 50-minute base timer. Iconic Hyperdrive triples the rewards."],
            ["Daily Quests", "Easy 10, Medium 25 chips", "Skip Daily Quest Crystals (30 Nova) while chips are your bottleneck."],
            ["Upgrade Chip Scrap", "5–60 chips per drop, by level", "Needs Blueprint Scrap level 1 first. Levels cost 2–45 Nova."],
            ["Selling Gold/Diamond/Rainbow droids", "Chips per sale", "Boosted by Upgrade Chip Sell Bonus (+50% per level, 4 levels)."],
            ["Party bonus", "+20% per other active party member", "Up to +100% with five others."],
          ],
        },
        {
          type: "callout",
          lead: "Collect before the cap",
          text: "The station stores 1 hour by default (up to 6 with Upgrade Chip Capacity) and stops when full. Collecting every hour or less keeps 100% of production; waiting 3 hours keeps only a third.",
        },
      ],
    },
    {
      heading: "Chip cost per upgrade step",
      blocks: [
        {
          type: "table",
          columns: ["Rarity", "Gold", "Diamond", "Rainbow", "Beskar", "Galactic", "Stellar", "Kyber", "Default to Kyber"],
          align: ["start", "end", "end", "end", "end", "end", "end", "end", "end"],
          rows: [
            ["Common", "10", "25", "40", "80", "120", "180", "240", "695"],
            ["Rare", "30", "60", "100", "250", "400", "750", "1,000", "2,590"],
            ["Epic", "120", "180", "240", "2,000", "5,000", "8,000", "12,000", "27,540"],
            ["Legendary", "400", "1,200", "2,500", "6,000", "16,000", "24,000", "30,000", "80,100"],
            ["Mythic", "4,000", "8,000", "14,000", "30,000", "60,000", "90,000", "110,000", "316,000"],
          ],
        },
        {
          type: "list",
          items: [
            "Save chips: three copies of the same droid at the same variant fuse into one copy a variant higher, which skips the chip cost for Mythics and Legendaries when you have duplicates.",
            "The Lucky Droid in the Cantina gives one free upgrade attempt every 24 hours: 30% success for Common, down to 2% for Mythic.",
            "Chips reset on a Super Rebirth, so spend them first. Upgrade Chips can never make a Scourge droid.",
          ],
        },
      ],
    },
  ],
  nova: [
    {
      heading: "Nova Crystal sources",
      blocks: [
        {
          type: "table",
          columns: ["Source", "Payout", "How often"],
          rows: [
            ["Super Rebirth", "11 at RB 12, 29 at RB 15, 79 at RB 20, 254 at RB 30, 529 at RB 40, 904 at RB 50, 1,129 at RB 55", "Each Super Rebirth (unlocks at RB 12)"],
            ["Rebirths 20 and up", "5 at RB 20, rising to 300 each from RB 35, then 350–400 for RB 41–48, 450 at RB 49, 500 at RB 50–52, 550 at RB 53–54, and 600 at RB 55", "Every rebirth from 20"],
            ["Hard Daily Quest", "5 Nova, +1 per 40 Rebirths", "Daily"],
            ["Daily Quest Crystals (30 Nova)", "Turns Easy and Medium chip rewards into the same Nova as Hard", "Daily, once bought"],
            ["Double Daily Quests (75 Nova)", "Lets you reset the set once after claiming all three", "Once per daily cycle"],
            ["Nova Crates", "Playtime reward", "Up to 3 a day, or 4–6 with More Nova Crates. One crate per 15 minutes of play; the timer pauses after 60 seconds without movement or a camera turn"],
            ["CB-23 Elphrona mission", "40 or 80 Nova (10% of runs), 5 average; tripled by Hyperdrive", "Free, 50-minute base timer"],
            ["Scourgedex first hand-ins", "5 / 10 / 15 / 20 / 25 Nova for Common to Mythic", "Once per droid"],
            ["Scourgedex milestones", "200 at 25 entries, 500 at 70", "Once"],
            ["Scourgedex Prestige", "500 Nova + 1 permanent Hive Mind", "Once per Scourge Friday, at 101/101"],
            ["Rainbow Super Crates", "3 Nova on about 2.1% of opens once all hats are owned; DJ R-3X pays the roll twice", "Needs Super Crates level 3 (85 Nova total)"],
            ["Tutorial", "100 Nova, BB-8's price", "Once"],
          ],
        },
      ],
    },
    {
      heading: "Nova Shop priority",
      blocks: [
        {
          type: "list",
          items: [
            "1. Credits level 1 (2 Nova), then cheap Credits levels while your multiplier is small. Each level adds +0.2, so its value fades as your multiplier grows.",
            "2. If you use the Scrap Station: Blueprint Scrap level 1 (1 Nova), then Scrap Value (from 25). Once your multiplier is large, Scrap Value usually beats Credits per Nova.",
            "3. Daily Quest Crystals (30) as soon as Nova is your bottleneck, unless you still need chips.",
            "4. Iconics for the jobs you do most: BB-8 (100) for chips, DJ R-3X (100) for World Missions, D-O (100) for fusions, C-3PO and R2-D2 (200 each), CB-23 (250), Scourge Prime (100).",
            "5. Upgrade Chip Station (120) if you play long sessions and collect about hourly. Second Companion Slot (250) once two companion effects help the same routine.",
            "6. Later: Double Daily Quests (75), Second Fusion Tank (300), Flawless Charm (500), Fusion Classes (500).",
            "Skip for progression: base paints (cosmetic) and lobby boost tokens, which expire. A 150-Nova Galactic Surge lasts 5 minutes.",
          ],
        },
      ],
    },
  ],
  scourge: [
    {
      heading: "Scourge Friday window",
      blocks: [
        {
          type: "text",
          text: "Return of the Scourge runs weekly from Thursday 9:00 PM to Friday 9:00 PM Pacific (05:00 UTC Friday to 05:00 UTC Saturday). Only in that window do Scourge blueprints spawn on the conveyor and World Missions pay Scourge Blueprint Crates, and only then can you Prestige the Scourgedex. You can submit Scourge droids to the Scourgedex any day.",
        },
        {
          type: "table",
          columns: ["Blueprint rarity", "Scourge chance on the conveyor"],
          rows: [
            ["Common", "1 in 20 (4.94%)"],
            ["Rare", "1 in 25 (4.00%)"],
            ["Epic", "1 in 23 (4.29%)"],
            ["Legendary", "1 in 32 (3.15%)"],
            ["Mythic", "1 in 57 (1.76%)"],
          ],
        },
      ],
    },
    {
      heading: "Scourge fusion plan",
      blocks: [
        {
          type: "list",
          items: [
            "One Scourge part is enough: put 1 Scourge ingredient in the left slot and Stellar or Kyber parts in the other two. Scourge and Stellar tie, and the left slot wins the tie. Slot order doesn't affect recipe matching.",
            "Hold rare Scourge ingredients (PZ, A-LT, MPH, BB9, KT) until you've fused the fusion-only droid that needs them. Handing one in uses it up.",
            "Roll Fusion Preservation on a rare Scourge ingredient at the Trait Scanner for a 2-for-1: the fusion is crafted and the ingredient is kept, so you can submit both.",
            "Prestige at 101/101 during the Friday window at Scourge's purple beam on the outskirts for +1 permanent Hive Mind and 500 Nova Crystals.",
            "Every 5 Scourgedex hand-ins pay a Scourge Blueprint Crate. Collecting 25 Scourge droid types adds +600% Credits Multi.",
          ],
        },
      ],
    },
    {
      heading: "Scourge fusion picks for the final ingredients",
      blocks: [
        {
          type: "table",
          columns: ["Fusion droid", "Left slot (Scourge)", "Other two slots (Stellar or Kyber)"],
          rows: [
            ["KL-NK", "PZ", "PZ + RIC"],
            ["AX-L", "MPH", "IG + IG"],
            ["STRD-3", "Senate Hovercam", "Senate Hovercam + MPH"],
            ["MO-TRO / SKM-MR", "A-LT", "A-LT + ECG / Snow Mouse"],
            ["HV-EE", "BB9", "BB9 + JO9-4MN"],
            ["TOR-Q", "KT", "KT + B2-RP"],
          ],
        },
      ],
    },
  ],
  traits: [
    {
      heading: "Which companion for each activity",
      blocks: [
        {
          type: "table",
          columns: ["Activity", "Equip", "Effect"],
          rows: [
            ["Earning credits", "TDA or KL-NK (activated Kyber)", "Credit Multiplier up to +2,400%; Overclocked doubles it"],
            ["Collecting Upgrade Chips", "BB-8", "2× Upgrade Chips from the station"],
            ["Selling droids", "C-3PO", "2× Droid Sell Value"],
            ["Fusions", "D-O, or a companion with Fusion Expert", "D-O halves fusion time; Fusion Expert adds +20% to +100% pickaxe amount"],
            ["World Missions", "DJ R-3X", "2× World Mission progress; pays the rolled crate reward twice"],
            ["Flawless hunting", "WG-22", "2× Flawless Chance"],
            ["Crafting", "Best Worker", "Crafting speed +0.2 to +2.4/sec by rarity and variant"],
            ["Scrap Station", "Best Astromech, or a Scrap Specialist trait", "Astromechs raise Pickaxe Level"],
          ],
        },
      ],
    },
    {
      heading: "Credit companion setup and trait targets",
      blocks: [
        {
          type: "callout",
          lead: "Best credit companions",
          text: "With the Second Companion Slot (250 Nova), equip 2 activated Kyber TDA or KL-NK at +2,400% Credit Multiplier each. Roll the Rainbow-only Overclocked trait on them to double each bonus to +4,800%, or +9,600% combined. Passive Credits (Rainbow-only, 25% Credits every 5 seconds) is the runner-up companion trait.",
        },
        {
          type: "table",
          columns: ["Where", "Trait to aim for", "Best roll"],
          rows: [
            ["Credit companions (TDA/KL-NK)", "Overclocked (Rainbow-only)", "Doubles companion bonus"],
            ["Companion, runner-up", "Passive Credits (Rainbow-only)", "25% Credits / 5 sec"],
            ["Placed earners", "Credit Per Second Multiplier", "+50% at Rainbow"],
            ["Placed earners", "Offline Earnings", "+10% at Rainbow"],
            ["Fusion ingredient", "Fusion Preservation (Rainbow-only)", "Keeps the droid after fusion"],
            ["Astromech mission slot", "Mission Efficiency", "+25% mission speed at Rainbow"],
          ],
        },
      ],
    },
    {
      heading: "Trait rules",
      blocks: [
        {
          type: "list",
          items: [
            "Scan a Default copy before upgrading: the first scan costs 3× the copy's blueprint cost, and each reroll grows from that cost, so higher variants cost much more.",
            "Only an equipped companion can be scanned. Each tier (Common, Gold, Diamond, Rainbow) is 25%. One specific Rainbow trait is about 1 in 60 on most droids.",
            "A trait works only in its slot type. Worker traits also work in mission slots; the 4 non-mission Shipyard stations count as Worker slots. Lounge slots give no trait effect.",
            "Iconic scans and rerolls cost 200 Nova each. Iconic traits survive Super Rebirth, and an Iconic's own trait is guaranteed by roll 60. Iconics can't roll Overclocked, Passive Credits or Fusion Preservation.",
            "Selling or fusing a droid loses its trait, except a Fusion Preservation droid, which is kept.",
          ],
        },
      ],
    },
  ],
  rebirth: [
    {
      heading: "Rebirth and Super Rebirth",
      blocks: [
        {
          type: "list",
          items: [
            "Look two or three rebirths ahead and craft droids you'll need again at a higher tier. A higher variant always covers a lower requirement, and a Scourge droid counts for any variant except a color-specific Kyber requirement.",
            "Kyber colors rank Green, Blue, Purple, Yellow, then Red. Red is a 5% roll and earns 4.8× inactive Kyber income. After 14 rolls the next color is guaranteed Red. Rebirths 51–55 ask for a Kyber color, and each path needs four Red Kyber droids across RB 53–55.",
            "There are 6 rebirth paths of 55 rebirths each. Your current path is on the top-right of the Rebirth screen, and each Super Rebirth advances 1 → 2 → 3 → 4 → 5 → 6 → 1. Use the Rebirth Optimizer to see which droids to keep for your path and horizon.",
            "Fusion unlocks at rebirth 3. Fusing three copies of a droid at the same variant raises it one variant, which can beat paying chips.",
            "Super Rebirth unlocks at rebirth 12 with a Rainbow Legendary or better. It pays more the later you do it, and adds permanent credit and XP multipliers.",
            "Suggested targets: first Super Rebirth around RB 15, then 17, 19, 22, 25, 30 and 35 as your runs get faster. Super Rebirth once the next rebirth is an hour or more of play away.",
            "Before a Super Rebirth, spend your Upgrade Chips; they reset. Afterwards, buy back Iconics for 1M credits each.",
          ],
        },
        {
          type: "table",
          columns: ["Super Rebirth at", "Nova Crystals", "Permanent credit multiplier"],
          align: ["start", "end", "end"],
          rows: [
            ["RB 12", "11", "+22%"],
            ["RB 15", "29", "+58%"],
            ["RB 20", "79", "+158%"],
            ["RB 25", "154", "+308%"],
            ["RB 30", "254", "+508%"],
            ["RB 35", "379", "+758%"],
            ["RB 40", "529", "+1,058%"],
            ["RB 45", "704", "+1,408%"],
            ["RB 50", "904", "+1,808%"],
            ["RB 55", "1,129", "+2,258%"],
          ],
        },
      ],
    },
    {
      heading: "Crafting speed",
      blocks: [
        {
          type: "list",
          items: [
            "Crafting time scales with variant: Gold 4×, Diamond 6×, Rainbow 8×, Beskar 10×, Galactic 14×, Stellar 18×, Kyber 36×, Scourge 14× the Default time.",
            "Protocol crafting slots speed up each bay's depot. C-3PO or Scourge Prime in a crafting slot gives +4,000% passive crafting progress (41× total).",
            "Nova Shop Crafting Speed starts at 3 Nova and never caps. A Crafting Boost token doubles crafting speed for a while.",
            "A Worker companion adds crafting speed, and that bonus keeps working while offline.",
            "Pickaxe crits and Echo Strike speed up hand crafting and fusion tanks; D-O halves fusion time.",
          ],
        },
      ],
    },
  ],
};
