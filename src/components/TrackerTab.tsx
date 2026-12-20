import { useState } from "react";
import { BOOK, DEX_TIERS } from "../data/book";
import { FUSION_SLUGS, RARITY_OPTIONS } from "../data/lookups";
import { PAGE_COPY } from "../data/nav";
import type { BookDroid, PageFilter, RarityFilter, StatusFilter, TypeFilter } from "../data/types";
import type { ProgressController } from "../hooks/useProgress";
import { normalize } from "../lib/normalize";
import { Section, Segmented, SelectField, StepButton, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";
import { ProgressCode } from "./ProgressCode";
import { ScourgedexBoard } from "./ScourgedexBoard";

const PAGE_OPTIONS: { value: PageFilter; label: string }[] = [
  { value: "All", label: "All pages" },
  { value: "1", label: "Page 1" },
  { value: "2", label: "Page 2" },
  { value: "3", label: "Page 3" },
  { value: "4", label: "Page 4" },
  { value: "5", label: "Page 5" },
];

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "All", label: "All types" },
  { value: "Regular", label: "Regular" },
  { value: "Fusion", label: "Fusion" },
  { value: "Protocol", label: "Protocol" },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "missing-droidex", label: "Missing from Droidex" },
  { value: "missing-scourgedex", label: "Missing from Scourgedex" },
  { value: "on-hand", label: "On Hand" },
];

const VIEW_OPTIONS: { value: "table" | "scourgedex"; label: string }[] = [
  { value: "table", label: "Table View" },
  { value: "scourgedex", label: "In-Game Scourgedex" },
];

export function TrackerTab({ progress }: { progress: ProgressController }) {
  const { droidex, dexOwned, inventory, setTier, toggleDex, setDexOwned, setCount } = progress;
  const [view, setView] = useState<"table" | "scourgedex">("table");
  const [bookPage, setBookPage] = useState<PageFilter>("All");
  const [bookRarity, setBookRarity] = useState<RarityFilter>("All");
  const [bookType, setBookType] = useState<TypeFilter>("All");
  const [bookStatus, setBookStatus] = useState<StatusFilter>("All");
  const [bookQuery, setBookQuery] = useState("");

  const droidexCount = BOOK.filter((droid) => droidex[droid.slug] !== undefined).length;
  const scourgedexCount = BOOK.filter((droid) => dexOwned.includes(droid.slug)).length;
  const missingFusions = FUSION_SLUGS.filter((slug) => !dexOwned.includes(slug)).length;
  const onHandTotal = BOOK.reduce((sum, droid) => sum + (inventory[droid.slug] ?? 0), 0);
  const copy = PAGE_COPY.tracker;

  const bookList = BOOK.filter((droid) => {
    if (bookPage !== "All" && String(droid.page) !== bookPage) return false;
    if (bookRarity !== "All" && droid.rarity !== bookRarity) return false;
    if (bookType !== "All" && droid.type !== bookType) return false;
    if (bookStatus === "missing-droidex" && droidex[droid.slug] !== undefined) return false;
    if (bookStatus === "missing-scourgedex" && dexOwned.includes(droid.slug)) return false;
    if (bookStatus === "on-hand" && (inventory[droid.slug] ?? 0) <= 0) return false;
    const needle = normalize(bookQuery);
    if (needle !== "" && !normalize(droid.name).includes(needle) && !normalize(droid.slug).includes(needle)) return false;
    return true;
  });

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <MetricGrid>
        <MetricCard label="Droidex Progress" value={`${droidexCount}/101`} hint="Tiers recorded" progress={droidexCount / 101} />
        <MetricCard label="Scourgedex Progress" value={`${scourgedexCount}/101`} hint="Submitted to the book" progress={scourgedexCount / 101} />
        <MetricCard label="Missing Fusions" value={`${missingFusions}/28`} hint="Still needed in Scourgedex" progress={(28 - missingFusions) / 28} />
        <MetricCard label="Scourge On Hand" value={`${onHandTotal}`} hint="Copies across the book" />
      </MetricGrid>
    <Section heading="Droidex & Scourgedex Tracker">
      <p>All 101 droids in the in-game book order, pages 1/5 to 5/5. Scourgedex and Scourge-on-hand checkmarks are shared with the Scourge Craft Planner. Tiers, checkmarks, and counts save in this browser automatically.</p>
      <ProgressCode progress={progress} />
      <Segmented label="Tracker view" value={view} options={VIEW_OPTIONS} onChange={setView} />
      {view === "scourgedex" ? (
        <ScourgedexBoard dexOwned={dexOwned} onToggle={toggleDex} onSetOwned={setDexOwned} />
      ) : (
        <>
          <div className="toolbar">
            <Segmented label="Book page" value={bookPage} options={PAGE_OPTIONS} onChange={setBookPage} />
            <Segmented label="Droid type" value={bookType} options={TYPE_OPTIONS} onChange={setBookType} />
          </div>
          <div className="toolbar">
            <SelectField label="Rarity" value={bookRarity} options={RARITY_OPTIONS} onChange={setBookRarity} />
            <Segmented label="Collection status" value={bookStatus} options={STATUS_OPTIONS} onChange={setBookStatus} />
            <TextInput label="Search" value={bookQuery} onChange={setBookQuery} placeholder="Search the 101 droids" />
          </div>
          {bookList.length > 0 ? (
            <div className="card-grid card-grid--tracker">
              {bookList.map((droid) => (
                <TrackerCard
                  key={droid.slug}
                  droid={droid}
                  tier={droidex[droid.slug]}
                  inScourgedex={dexOwned.includes(droid.slug)}
                  onHand={inventory[droid.slug] ?? 0}
                  onTier={(tier) => setTier(droid.slug, tier)}
                  onToggleDroidex={() => setTier(droid.slug, droidex[droid.slug] === undefined ? 0 : null)}
                  onToggleScourgedex={() => toggleDex(droid.slug)}
                  onHandChange={(count) => setCount(droid.slug, count)}
                />
              ))}
            </div>
          ) : (
            <p>No droids match these filters.</p>
          )}
        </>
      )}
    </Section>
    </>
  );
}

function TrackerCard({
  droid,
  tier,
  inScourgedex,
  onHand,
  onTier,
  onToggleDroidex,
  onToggleScourgedex,
  onHandChange,
}: {
  droid: BookDroid;
  tier: number | undefined;
  inScourgedex: boolean;
  onHand: number;
  onTier: (tier: number) => void;
  onToggleDroidex: () => void;
  onToggleScourgedex: () => void;
  onHandChange: (count: number) => void;
}) {
  const inDroidex = tier !== undefined;
  return (
    <article className={`tracker-card${inScourgedex || inDroidex ? " is-marked" : ""}`}>
      <DroidPortrait slug={droid.slug} name={droid.name} rarity={droid.rarity} />
      <p className="kicker">
        {droid.rarity} · {droid.type}
        {droid.type === "Fusion" && droid.role === "Protocol" ? " · Protocol" : ""} · P{droid.page}
      </p>
      <button type="button" className={inDroidex ? "pill is-on" : "pill"} aria-pressed={inDroidex} onClick={onToggleDroidex}>
        {inDroidex ? "✓ In Droidex" : "In Droidex"}
      </button>
      {inDroidex ? (
        <div className="tier-row">
          {DEX_TIERS.map((name, index) => (
            <button
              key={name}
              type="button"
              className={tier === index ? "pill is-on" : "pill"}
              aria-pressed={tier === index}
              title={`Highest tier: ${name}`}
              onClick={() => onTier(index)}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}
      <button type="button" className={inScourgedex ? "pill is-on" : "pill"} aria-pressed={inScourgedex} onClick={onToggleScourgedex}>
        {inScourgedex ? "✓ In Scourgedex" : "In Scourgedex"}
      </button>
      <div className="stepper">
        <StepButton label="−" onClick={() => onHandChange(onHand - 1)} disabled={onHand <= 0} />
        <span className={onHand > 0 ? "count is-hot" : "count"}>{onHand}</span>
        <StepButton label="+" onClick={() => onHandChange(onHand + 1)} />
      </div>
      <p className="kicker">Scourge on hand</p>
    </article>
  );
}
