import { useMemo, useState } from "react";
import { PAGE_COPY } from "../data/nav";
import {
  BEST_PICKS,
  BOSS_B9_LEVEL,
  BOSS_B9_NOTES,
  BOSS_B9_RECLAIM_CREDITS,
  CONTRACTS,
  CONTRACT_GOTCHAS,
  CONTRACT_TIERS,
  HOW_IT_WORKS,
  LUCKY_PIT_ODDS,
  REBIRTH_NOTES,
  REPUTATION_LEVELS,
  REPUTATION_MAX_LEVEL,
  REPUTATION_MAX_XP,
  REPUTATION_RANKS,
  SHOP_ITEMS,
  SHOP_UPGRADES,
  SPECIAL_CONTRACTS_COST,
  SPECIAL_CONTRACTS_LEVEL,
  SPECIAL_SPAWN_NOTES,
  STANDING_DEFAULT,
  STANDING_MAX,
  STANDING_MIN,
  STANDING_NOTES,
  STANDING_TIERS,
  TIER_DEFINITIONS,
  UPGRADE_TOKEN_TOTAL,
  clampStanding,
  filterContracts,
  formatCount,
  standingTier,
  tokenPayout,
  xpPayout,
  type ContractTierFilter,
} from "../data/reputation";
import { BulletList, Button, Callout, DataTable, Note, Section, Segmented, TextInput } from "./Controls";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";

const TIER_OPTIONS: { value: ContractTierFilter; label: string }[] = [
  { value: "All", label: "All" },
  ...CONTRACT_TIERS.map((tier) => ({ value: tier, label: tier })),
];

const CONTRACT_COLUMNS = ["Contract", "What to do", "Time", "Level", "XP", "Tokens", "Tier"];
const CONTRACT_ALIGN = ["start", "start", "start", "end", "end", "end", "start"] as const;

export function ReputationGuide() {
  const copy = PAGE_COPY.reputation;
  const [tier, setTier] = useState<ContractTierFilter>("All");
  const [query, setQuery] = useState("");
  const [bossB9, setBossB9] = useState(false);
  const [standing, setStanding] = useState(STANDING_DEFAULT);

  const filtered = useMemo(() => filterContracts(CONTRACTS, { tier, query }), [query, tier]);
  const isFiltered = query !== "" || tier !== "All" || bossB9 || standing !== STANDING_DEFAULT;
  const currentTier = standingTier(standing);
  const cleanSweepTokens = tokenPayout(4_000, standing, bossB9);
  const cleanSweepXp = xpPayout(2_500, standing);

  const rows = filtered.map((contract) => [
    contract.name,
    contract.task,
    contract.time,
    String(contract.level),
    formatCount(xpPayout(contract.xp, standing)),
    formatCount(tokenPayout(contract.tokens, standing, bossB9)),
    contract.tier,
  ]);

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <MetricGrid>
        <MetricCard label="Contracts" value={`${CONTRACTS.length}`} hint="Easy, Medium, Hard, and Special" />
        <MetricCard label="Shop upgrades" value={formatCount(UPGRADE_TOKEN_TOTAL)} hint="Tokens for all eight permanent upgrades" />
        <MetricCard label="Max level" value={`${REPUTATION_MAX_LEVEL}`} hint={`${formatCount(REPUTATION_MAX_XP)} XP to reach 50`} />
        <MetricCard label="Boss B9" value={`Level ${BOSS_B9_LEVEL}`} hint="Free claim, then 2× Syndicate Tokens" />
      </MetricGrid>

      <Section heading="How the Reputation System works">
        <p>
          Accept a contract at the job board in the Lobby, finish it, and collect your pay at the same board. Contracts pay Syndicate Tokens for Boss B9's shop and Reputation XP. Boss B9 joins you for free at level {BOSS_B9_LEVEL}. Level {REPUTATION_MAX_LEVEL} takes {formatCount(REPUTATION_MAX_XP)} XP.
        </p>
        <Callout lead="Start here">
          <p>Accept a contract you can finish with what you already have, then buy the Special Contracts upgrade at level {SPECIAL_CONTRACTS_LEVEL}.</p>
        </Callout>
        <BulletList items={[...HOW_IT_WORKS]} />
      </Section>

      <Section heading="Which contracts to pick">
        <BulletList items={[...BEST_PICKS]} />
        <Note>{TIER_DEFINITIONS.join(" ")}</Note>
      </Section>

      <Section heading="Contract rules that catch players out">
        <BulletList items={[...CONTRACT_GOTCHAS]} />
      </Section>

      <Section heading="All contracts">
        <p>
          Pay below updates live from Syndicate Standing and the Boss B9 toggle. Base table values are 100% Standing with no Contract Specialist bonus. Contract Specialist can double tokens again, including Boss B9's bonus, for up to 4× tokens.
        </p>
        <div className="reputation-filters">
          <TextInput label="Search" value={query} onChange={setQuery} placeholder="Contract name, task, or tier" />
          <div className="field tier-field">
            <span>Tier</span>
            <Segmented label="Contract tier" value={tier} options={TIER_OPTIONS} onChange={setTier} />
          </div>
          <div className="field standing-field">
            <span>Syndicate Standing %</span>
            <div className="standing-control">
              <input
                type="range"
                min={STANDING_MIN}
                max={STANDING_MAX}
                step={1}
                value={standing}
                aria-valuemin={STANDING_MIN}
                aria-valuemax={STANDING_MAX}
                aria-valuenow={standing}
                aria-label="Syndicate Standing percent"
                onChange={(event) => setStanding(clampStanding(Number(event.target.value)))}
              />
              <strong>
                {standing}% · {currentTier.name}
              </strong>
            </div>
          </div>
          <div className="reputation-filter-actions">
            <button
              type="button"
              className={bossB9 ? "pill pill--accent is-on" : "pill"}
              aria-pressed={bossB9}
              onClick={() => setBossB9((value) => !value)}
            >
              Boss B9 (2× Tokens)
            </button>
            {isFiltered ? (
              <Button
                label="Clear filters"
                quiet
                onClick={() => {
                  setQuery("");
                  setTier("All");
                  setBossB9(false);
                  setStanding(STANDING_DEFAULT);
                }}
              />
            ) : null}
          </div>
        </div>
        <p className="meta">
          Showing {filtered.length} of {CONTRACTS.length} contracts · Standing {standing}% ({currentTier.name})
          {bossB9 ? " · Boss B9 doubles tokens" : ""} · Clean Sweep pays {formatCount(cleanSweepTokens)} tokens and {formatCount(cleanSweepXp)} XP
        </p>
        {filtered.length === 0 ? <Note>No contracts match those filters.</Note> : <ContractTable rows={rows} />}
        <BulletList items={[...SPECIAL_SPAWN_NOTES]} />
      </Section>

      <Section heading="Boss B9's shop: permanent upgrades">
        <p>All eight upgrades cost {formatCount(UPGRADE_TOKEN_TOTAL)} Syndicate Tokens. Contract Specialist doubles Boss B9's bonus too, so a contract can pay 4× tokens. Cheaper Chips rounds the final cost and applies to every droid upgrade. More Nova Crates raises the daily Nova Crate limit from 3 to 4, 5, or 6.</p>
        <DataTable
          columns={["Upgrade", "Each level gives", "At max", "Cost for each level", "Reputation level needed", "Total tokens"]}
          align={["start", "start", "start", "start", "start", "end"]}
          rows={SHOP_UPGRADES.map((upgrade) => [
            upgrade.name,
            upgrade.perLevel,
            upgrade.atMax,
            upgrade.costs.map(formatCount).join(", "),
            upgrade.levelsNeeded.join(", "),
            formatCount(upgrade.totalTokens),
          ])}
        />
      </Section>

      <Section heading="Feelin' Lucky: Lucky Pit odds">
        <DataTable
          columns={["Droid rarity", "No upgrade", "Level 1", "Level 2", "Level 3", "Level 4"]}
          align={["start", "end", "end", "end", "end", "end"]}
          rows={LUCKY_PIT_ODDS.map((row) => [row.rarity, ...row.odds])}
        />
        <Note>Iconic droids can't use the Lucky Pit. Second Chances raises Lucky Pit tries up to 4 every 22 hours.</Note>
      </Section>

      <Section heading="Boss B9's shop: boosts, items, and paints">
        <DataTable
          columns={["Item", "Tokens", "Reputation level", "What it does"]}
          align={["start", "end", "end", "start"]}
          rows={SHOP_ITEMS.map((item) => [item.name, formatCount(item.tokens), String(item.level), item.effect])}
        />
        <Note>
          Special Contracts costs {formatCount(SPECIAL_CONTRACTS_COST)} tokens at level {SPECIAL_CONTRACTS_LEVEL}. Boost timers only run while you are in the game. You can't buy a boost again while it is active.
        </Note>
      </Section>

      <Section heading="Syndicate Standing">
        <DataTable
          columns={["Standing", "Contract pay"]}
          rows={STANDING_TIERS.map((tierRow) => [tierRow.name, tierRow.pay])}
        />
        <BulletList items={[...STANDING_NOTES]} />
      </Section>

      <Section heading="Reputation levels and ranks">
        <DataTable
          columns={["Rank", "Starts at level", "Total XP needed"]}
          align={["start", "end", "end"]}
          rows={REPUTATION_RANKS.map((rank) => [rank.name, String(rank.level), formatCount(rank.totalXp)])}
        />
        <DataTable
          columns={["Level", "Total XP", "XP to the next level"]}
          align={["end", "end", "end"]}
          rows={REPUTATION_LEVELS.map((row) => [String(row.level), formatCount(row.totalXp), row.xpToNext === null ? "Max" : formatCount(row.xpToNext)])}
        />
      </Section>

      <Section heading="How to get Boss B9">
        <BulletList items={[...BOSS_B9_NOTES]} />
      </Section>

      <Section heading="What you keep after a Rebirth">
        <Callout lead="Syndicate progress stays">
          <p>
            All Reputation progress — level, Syndicate Tokens, Standing, active contract, and every Boss B9 shop upgrade — carries through both Rebirth and Super Rebirth. Only Boss B9 himself resets with your droids on Super Rebirth and can be reclaimed at the Iconic vendor for {formatCount(BOSS_B9_RECLAIM_CREDITS)} Credits.
          </p>
        </Callout>
        <BulletList items={[...REBIRTH_NOTES]} />
      </Section>
    </>
  );
}

function ContractTable({ rows }: { rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table className="contract-table compact-stack">
        <thead>
          <tr>
            {CONTRACT_COLUMNS.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, index) => (
                <td key={`${CONTRACT_COLUMNS[index]}-${cell}`} className={CONTRACT_ALIGN[index] === "end" ? "num" : undefined}>
                  <span className="cell-label">{CONTRACT_COLUMNS[index]}</span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
