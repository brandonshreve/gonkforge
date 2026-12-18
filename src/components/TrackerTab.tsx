import { useMemo, useState } from "react";
import { BOOK, DEX_TIERS } from "../data/book";
import { FUSION_SLUGS, RARITY_OPTIONS } from "../data/lookups";
import type { BookDroid, PageFilter, RarityFilter, StatusFilter, TypeFilter } from "../data/types";
import type { ProgressController } from "../hooks/useProgress";
import { decodeProgress, encodeProgress } from "../lib/codec";
import { normalize } from "../lib/normalize";
import { Button, Note, Section, Segmented, SelectField, StepButton, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";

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

export function TrackerTab({ progress }: { progress: ProgressController }) {
  const { droidex, dexOwned, inventory, setTier, toggleDex, setCount, replaceAll } = progress;
  const [bookPage, setBookPage] = useState<PageFilter>("All");
  const [bookRarity, setBookRarity] = useState<RarityFilter>("All");
  const [bookType, setBookType] = useState<TypeFilter>("All");
  const [bookStatus, setBookStatus] = useState<StatusFilter>("All");
  const [bookQuery, setBookQuery] = useState("");
  const [importCode, setImportCode] = useState("");
  const [progressNote, setProgressNote] = useState("");

  const droidexCount = BOOK.filter((droid) => droidex[droid.slug] !== undefined).length;
  const scourgedexCount = BOOK.filter((droid) => dexOwned.includes(droid.slug)).length;
  const missingFusions = FUSION_SLUGS.filter((slug) => !dexOwned.includes(slug)).length;
  const onHandTotal = BOOK.reduce((sum, droid) => sum + (inventory[droid.slug] ?? 0), 0);
  const progressCode = useMemo(() => encodeProgress(droidex, dexOwned, inventory), [droidex, dexOwned, inventory]);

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

  const loadProgress = () => {
    const parsed = decodeProgress(importCode);
    if (!parsed) {
      setProgressNote("That progress code couldn't be read. Paste the whole code, starting with DT1|.");
      return;
    }
    replaceAll(parsed);
    setImportCode("");
    setProgressNote("Progress loaded.");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(progressCode);
      setProgressNote("Progress code copied.");
    } catch {
      setProgressNote("Select the progress code and copy it.");
    }
  };

  return (
    <Section heading="Droidex & Scourgedex Tracker">
      <p>All 101 droids in the in-game book order, pages 1/5 to 5/5. Scourgedex and Scourge-on-hand checkmarks are shared with the Scourge Craft Planner. Tiers, checkmarks, and counts save in this browser automatically.</p>
      <div className="stats">
        <span>Droidex: {droidexCount}/101</span>
        <span>Scourgedex: {scourgedexCount}/101</span>
        <span>Missing Fusions: {missingFusions}/28</span>
        <span>Scourge On Hand: {onHandTotal}</span>
      </div>
      <div className="code-panel">
        <div className="code-block">
          <span>Your progress code</span>
          <code>{progressCode}</code>
          <Button label="Copy code" quiet onClick={() => void copyCode()} />
        </div>
        <form
          className="paste-row"
          onSubmit={(event) => {
            event.preventDefault();
            loadProgress();
          }}
        >
          <TextInput label="Paste a progress code to load" value={importCode} onChange={setImportCode} placeholder="DT1|..." />
          <Button label="Load" type="submit" />
        </form>
      </div>
      {progressNote !== "" ? <Note>{progressNote}</Note> : null}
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
    </Section>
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
