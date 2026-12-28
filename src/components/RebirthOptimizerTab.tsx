import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_SLUG } from "../data/lookups";
import { PAGE_COPY } from "../data/nav";
import {
  PATH_CALLOUTS,
  PATH_IDS,
  REBIRTH_PATHS,
  type PathId,
  type RebirthRequirementTier,
} from "../data/rebirthPaths";
import { normalize } from "../lib/normalize";
import {
  MAX_CURRENT_REBIRTH,
  clampCurrentRebirth,
  formatNeedLadder,
  optimizeRebirthPath,
  type Horizon,
} from "../lib/rebirthOptimizer";
import {
  loadRebirthOptimizerPrefs,
  saveRebirthOptimizerPrefs,
} from "../lib/rebirthOptimizerStorage";
import { Callout, Note, Section, Segmented, StepButton, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";

const PATH_OPTIONS = PATH_IDS.map((path) => ({ value: String(path) as `${PathId}`, label: `Path ${path}` }));

const HORIZON_OPTIONS: { value: `${Horizon}`; label: string }[] = [
  { value: "12", label: "Super Rebirth · RB 12" },
  { value: "20", label: "Deep Push · RB 20" },
  { value: "55", label: "Full Path · RB 55" },
];

const PRESETS: { label: string; currentRebirth?: number; horizon: Horizon }[] = [
  { label: "RB 0–12 Super Rebirth Sprint", currentRebirth: 0, horizon: 12 },
  { label: "RB 13–20", horizon: 20 },
  { label: "Full RB 1–55", horizon: 55 },
];

const TABLE_RANGES = [
  { value: "1-12", label: "RB 1–12" },
  { value: "13-20", label: "RB 13–20" },
  { value: "21-55", label: "RB 21–55" },
  { value: "all", label: "All" },
] as const;
type TableRange = (typeof TABLE_RANGES)[number]["value"];

function rangeBounds(range: TableRange): [number, number] {
  if (range === "1-12") return [1, 12];
  if (range === "13-20") return [13, 20];
  if (range === "21-55") return [21, 55];
  return [1, 55];
}

function tierClass(tier: RebirthRequirementTier): string {
  return `req-tier req-tier--${tier.toLowerCase().replace(/\s+/g, "-")}`;
}

function RequirementChip({ slug, tier }: { slug: string; tier: RebirthRequirementTier }) {
  const droid = BOOK_BY_SLUG[slug];
  return (
    <span className="req-chip">
      <DroidPortrait slug={slug} name={droid?.name ?? slug} rarity={droid?.rarity} showName={false} />
      <span className="req-chip-copy">
        <strong>{droid?.name ?? slug}</strong>
        <span className={tierClass(tier)}>{tier}</span>
      </span>
    </span>
  );
}

export function RebirthOptimizerTab() {
  const copy = PAGE_COPY.optimizer;
  const [prefs, setPrefs] = useState(loadRebirthOptimizerPrefs);
  const [query, setQuery] = useState("");
  const [tableRange, setTableRange] = useState<TableRange>("all");

  useEffect(() => {
    saveRebirthOptimizerPrefs(prefs);
  }, [prefs]);

  const result = useMemo(
    () => optimizeRebirthPath(prefs.path, prefs.currentRebirth, prefs.horizon),
    [prefs],
  );

  const nextLabel = result.nextRebirth ? `RB ${result.nextRebirth.rebirth}` : "Path complete";
  const nextHint = result.nextRebirth
    ? result.nextRebirth.droids
        .map((requirement) => `${BOOK_BY_SLUG[requirement.slug]?.name ?? requirement.slug} · ${requirement.tier}`)
        .join(" · ")
    : "No further rebirths on this path";

  const [rangeStart, rangeEnd] = rangeBounds(tableRange);
  const needle = normalize(query);
  const visibleRows = REBIRTH_PATHS[prefs.path].filter((row) => {
    if (row.rebirth < rangeStart || row.rebirth > rangeEnd) return false;
    if (needle === "") return true;
    if (String(row.rebirth).includes(query.trim()) || `rb${row.rebirth}`.includes(needle)) return true;
    return row.droids.some((requirement) => {
      const name = BOOK_BY_SLUG[requirement.slug]?.name ?? requirement.slug;
      return normalize(name).includes(needle) || normalize(requirement.tier).includes(needle);
    });
  });

  const setPath = (value: `${PathId}`) => {
    setPrefs((current) => ({ ...current, path: Number(value) as PathId }));
  };
  const setHorizon = (value: `${Horizon}`) => {
    setPrefs((current) => ({ ...current, horizon: Number(value) as Horizon }));
  };
  const setCurrent = (value: number) => {
    setPrefs((current) => ({ ...current, currentRebirth: clampCurrentRebirth(value) }));
  };

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />

      <Section heading="Your path and rebirth">
        <p className="note">
          Your current path number is on the top-right of the in-game Rebirth screen. Super Rebirth advances
          Path 1 → 2 → 3 → 4 → 5 → 6 → 1 and resets you to RB 0. A normal Rebirth keeps your droids and
          resets credits.
        </p>
        <div className="optimizer-controls">
          <div className="field">
            <span>Rebirth path</span>
            <Segmented label="Rebirth path" value={String(prefs.path) as `${PathId}`} options={PATH_OPTIONS} onChange={setPath} />
          </div>
          <div className="field">
            <span>Target horizon</span>
            <Segmented
              label="Target horizon"
              value={String(prefs.horizon) as `${Horizon}`}
              options={HORIZON_OPTIONS}
              onChange={setHorizon}
            />
          </div>
        </div>
        <div className="standing-field">
          <div className="field">
            <span>Current rebirth</span>
            <div className="standing-control">
              <StepButton label="−" onClick={() => setCurrent(prefs.currentRebirth - 1)} disabled={prefs.currentRebirth <= 0} />
              <input
                type="range"
                min={0}
                max={MAX_CURRENT_REBIRTH}
                value={prefs.currentRebirth}
                aria-label="Current rebirth"
                onChange={(event) => setCurrent(Number(event.target.value))}
              />
              <StepButton label="+" onClick={() => setCurrent(prefs.currentRebirth + 1)} disabled={prefs.currentRebirth >= MAX_CURRENT_REBIRTH} />
              <strong>RB {prefs.currentRebirth}</strong>
            </div>
          </div>
        </div>
        <div className="reputation-filter-actions">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={prefs.horizon === preset.horizon ? "pill pill--accent is-on" : "pill"}
              onClick={() =>
                setPrefs((current) => ({
                  ...current,
                  horizon: preset.horizon,
                  currentRebirth: preset.currentRebirth ?? current.currentRebirth,
                }))
              }
            >
              {preset.label}
            </button>
          ))}
        </div>
        <Note>
          Super Rebirth loops only need droids through RB 12. Deep Push keeps anything still required through
          RB 20 or RB 55. Keep lists are for this path only — Super Rebirth wipes non-Iconic droids, and
          Iconics can be reclaimed for 1M Credits.
        </Note>
      </Section>

      <MetricGrid>
        <MetricCard label="Next rebirth" value={nextLabel} hint={nextHint} />
        <MetricCard
          label="Droids to keep"
          value={`${result.keep.length}`}
          hint={`Needed from RB ${prefs.currentRebirth + 1} through RB ${prefs.horizon}`}
        />
        <MetricCard
          label="Safe to sell"
          value={`${result.sell.length}`}
          hint="Finished on this path inside your horizon"
        />
        <MetricCard
          label="Multi-use MVPs"
          value={`${result.mvps.length}`}
          hint="Appear 2+ times ahead — keep upgrading"
        />
      </MetricGrid>

      {result.nextRebirth ? (
        <Section heading={`Next rebirth · RB ${result.nextRebirth.rebirth}`}>
          <p className="note">
            {result.nextRebirth.credits} Credits
            {result.nextRebirth.unlocks ? ` · Unlocks ${result.nextRebirth.unlocks}` : ""}
            . Place all three in your base (working or Lounge). A higher tier covers a lower one, Kyber must
            be activated, and a Scourge copy covers any non-color-specific tier.
          </p>
          <div className="next-rebirth-row">
            {result.nextRebirth.droids.map((requirement) => (
              <RequirementChip key={`${requirement.slug}-${requirement.tier}`} slug={requirement.slug} tier={requirement.tier} />
            ))}
          </div>
          {result.nextRebirth.disputed ? <Callout lead="Check in game">{result.nextRebirth.disputed}</Callout> : null}
        </Section>
      ) : null}

      <Section heading="Keep and upgrade">
        <p className="note">
          Every droid still required from RB {prefs.currentRebirth + 1} through RB {prefs.horizon}, sorted by
          the soonest rebirth that needs it. Upgrade in place when the same droid returns at a higher tier.
        </p>
        {result.keep.length === 0 ? (
          <p className="note">No remaining requirements inside this horizon. Switch to a deeper push if you plan to keep going.</p>
        ) : (
          <div className="keep-grid">
            {result.keep.map((entry) => {
              const droid = BOOK_BY_SLUG[entry.slug];
              return (
                <article key={entry.slug} className="keep-card">
                  <DroidPortrait slug={entry.slug} name={entry.name} rarity={droid?.rarity} showName={false} />
                  <div className="keep-card-copy">
                    <div className="target-title">
                      <strong>{entry.name}</strong>
                      {entry.multiUse ? <span className="hold-badge">Multi-use</span> : null}
                    </div>
                    <p className="need-ladder">{formatNeedLadder(entry.needs)}</p>
                    <p className="kicker">
                      Next: RB {entry.nextRebirth} · {entry.nextTier}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Section>

      <Section heading="Safe to sell">
        <Callout lead="Sell with care">
          These droids were required at RB {prefs.currentRebirth} or earlier and are not needed again through
          RB {prefs.horizon}. Keep top credit earners, Flawless droids, Iconics, Protocol boosters, chip-station
          droids, and anything wanted for Scourgedex or a fusion. Never sell a Flawless droid.
        </Callout>
        {result.sell.length === 0 ? (
          <p className="note">Nothing from earlier rebirths is finished yet for this horizon.</p>
        ) : (
          <div className="keep-grid">
            {result.sell.map((entry) => {
              const droid = BOOK_BY_SLUG[entry.slug];
              return (
                <article key={entry.slug} className="keep-card keep-card--sell">
                  <DroidPortrait slug={entry.slug} name={entry.name} rarity={droid?.rarity} showName={false} />
                  <div className="keep-card-copy">
                    <div className="target-title">
                      <strong>{entry.name}</strong>
                      <span className="safe-badge">Safe to sell</span>
                    </div>
                    <p className="kicker">
                      Last needed at RB {entry.lastRebirth} · {entry.lastTier}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Section>

      <Section heading="Fusion stand-ins for this path">
        <p className="note">
          Since v1.38 a fusion droid counts for each ingredient in its recipe. These fusions cover two or more
          upcoming requirements on Path {prefs.path} through RB {prefs.horizon}. Fusing consumes the parts, so
          only fuse droids you will not need separately soon.
        </p>
        {result.fusionStandIns.length === 0 ? (
          <p className="note">No fusion currently covers two or more upcoming requirements in this horizon.</p>
        ) : (
          <div className="keep-grid">
            {result.fusionStandIns.map((entry) => {
              const droid = BOOK_BY_SLUG[entry.slug];
              return (
                <article key={entry.slug} className="keep-card">
                  <DroidPortrait slug={entry.slug} name={entry.name} rarity={droid?.rarity} showName={false} />
                  <div className="keep-card-copy">
                    <strong>{entry.name}</strong>
                    <p className="need-ladder">Covers {entry.covered.map((part) => part.name).join(", ")}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Section>

      <Section heading={`Path ${prefs.path} notes`}>
        <ul className="bullets">
          {PATH_CALLOUTS[prefs.path].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Callout lead="Keep rules">
          Required droids must be in your base. Higher tier covers lower tier. Scourge covers any
          non-color-specific tier, including generic Kyber. Color-specific Kyber (Blue, Purple, Yellow, Red) still
          needs that color or better.
        </Callout>
      </Section>

      <Section heading={`Path ${prefs.path} roadmap`}>
        <div className="optimizer-table-tools">
          <TextInput label="Search droids or tiers" value={query} onChange={setQuery} placeholder="Gonk, Beskar, Kyber…" />
          <div className="field">
            <span>Range</span>
            <Segmented
              label="Roadmap range"
              value={tableRange}
              options={TABLE_RANGES.map((range) => ({ value: range.value, label: range.label }))}
              onChange={setTableRange}
            />
          </div>
        </div>
        <div className="table-wrap">
          <table className="roadmap-table">
            <thead>
              <tr>
                <th scope="col">RB</th>
                <th scope="col">Credits</th>
                <th scope="col">Required droids</th>
                <th scope="col">Unlocks</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const next = result.nextRebirth?.rebirth === row.rebirth;
                const done = row.rebirth <= prefs.currentRebirth;
                const className = next ? "is-next" : done ? "is-done" : undefined;
                return (
                  <tr key={row.rebirth} className={className}>
                    <td>
                      <span className="cell-label">RB</span>
                      {row.rebirth}
                      {next ? <span className="ready-badge">Next</span> : null}
                      {done ? <span className="safe-badge">Done</span> : null}
                      {row.disputed ? <span className="hold-badge">Check in game</span> : null}
                    </td>
                    <td>
                      <span className="cell-label">Credits</span>
                      {row.credits}
                    </td>
                    <td>
                      <span className="cell-label">Required droids</span>
                      <div className="roadmap-droids">
                        {row.droids.map((requirement) => (
                          <RequirementChip
                            key={`${row.rebirth}-${requirement.slug}`}
                            slug={requirement.slug}
                            tier={requirement.tier}
                          />
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className="cell-label">Unlocks</span>
                      {row.unlocks || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visibleRows.length === 0 ? <p className="note">No rebirths match that search in this range.</p> : null}
      </Section>
    </>
  );
}
