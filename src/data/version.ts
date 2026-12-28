export const TRACKED_GAME_VERSION = "1.43.3";
export const DATA_CHECKED_ON = "December 27, 2026";
export const MAX_REBIRTH = 55;

export const DATA_SOURCES = [
  {
    name: "Droidex",
    href: "https://www.dubtrackr.win/droidex/updates/",
    detail: "v1.41–v1.43.3",
  },
  {
    name: "DroidIndex",
    href: "https://droidindex.com/",
    detail: "rebirths 1–55 and Red Kyber",
  },
  {
    name: "Droid Tycoon Helper",
    href: "https://droidtycoonhelper.com/",
    detail: "v1.42–v1.43 path tables",
  },
] as const;

export const DATA_VERSION_SUMMARY =
  `Checked ${DATA_CHECKED_ON} against Droidex (v1.41–v${TRACKED_GAME_VERSION}), DroidIndex, and Droid Tycoon Helper. Rebirth paths run through RB ${MAX_REBIRTH}. Reputation data is from v1.43.2–v1.43.3. Droid pictures from Droidex and DroidIndex.`;
