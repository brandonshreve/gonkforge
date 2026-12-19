import { useMemo, useState } from "react";
import { BOOK } from "../data/book";
import { INGREDIENTS } from "../data/ingredients";
import { DEX_DROIDS, DISPLAY_NAME, FUSION_SLUGS, INGREDIENT_SLUGS, NAME_LOOKUP, RARITY_OPTIONS } from "../data/lookups";
import { PAGE_COPY } from "../data/nav";
import type { DexKindFilter, IngredientInfo, RarityFilter, TargetScope } from "../data/types";
import type { ProgressController } from "../hooks/useProgress";
import { normalize } from "../lib/normalize";
import { parseDroidList } from "../lib/parse";
import { planCrafts, type CraftPlan, type ExtraPlan, type PlanSlot } from "../lib/planner";
import { rankPreservationTargets, type PreservationTarget } from "../lib/ranking";
import { Button, Note, Section, Segmented, SelectField, StepButton, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";

const KIND_OPTIONS: { value: DexKindFilter; label: string }[] = [
  { value: "All", label: "All (66)" },
  { value: "Fusion", label: "Fusion Droids (28)" },
  { value: "Ingredient", label: "Ingredients (38)" },
];

const SCOPE_OPTIONS: { value: TargetScope; label: string }[] = [
  { value: "inventory", label: "My Current Scourge Inventory" },
  { value: "all", label: "All Remaining Missing Fusions" },
];

export function PlannerTab({ progress }: { progress: ProgressController }) {
  const { droidex, dexOwned, inventory, toggleDex, setDexOwned, setCount, clearInventory } = progress;
  const [pasteText, setPasteText] = useState("");
  const [pasteNote, setPasteNote] = useState("");
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerRarity, setPickerRarity] = useState<RarityFilter>("All");
  const [dexOpen, setDexOpen] = useState(true);
  const [dexKind, setDexKind] = useState<DexKindFilter>("All");
  const [dexRarity, setDexRarity] = useState<RarityFilter>("All");
  const [dexQuery, setDexQuery] = useState("");
  const [dexPaste, setDexPaste] = useState("");
  const [dexNote, setDexNote] = useState("");
  const [targetScope, setTargetScope] = useState<TargetScope | "auto">("auto");

  const plan = useMemo(() => planCrafts(inventory, dexOwned, dexOwned), [inventory, dexOwned]);
  const dexFusions = FUSION_SLUGS.filter((slug) => dexOwned.includes(slug));
  const dexIngredients = INGREDIENT_SLUGS.filter((slug) => dexOwned.includes(slug));
  const dexList = DEX_DROIDS.filter(
    (droid) =>
      (dexKind === "All" || droid.kind === dexKind) &&
      (dexRarity === "All" || droid.rarity === dexRarity) &&
      (normalize(dexQuery) === "" || normalize(droid.name).includes(normalize(dexQuery))),
  );
  const selected = INGREDIENTS.filter((ingredient) => (inventory[ingredient.slug] ?? 0) > 0);
  const totalSelected = selected.reduce((sum, ingredient) => sum + (inventory[ingredient.slug] ?? 0), 0);
  const effectiveScope: TargetScope = targetScope === "auto" ? (totalSelected > 0 ? "inventory" : "all") : targetScope;
  const targets = useMemo(
    () => rankPreservationTargets(dexOwned, inventory, effectiveScope),
    [dexOwned, inventory, effectiveScope],
  );
  const pickerList = INGREDIENTS.filter(
    (ingredient) =>
      (pickerRarity === "All" || ingredient.rarity === pickerRarity) &&
      (normalize(pickerQuery) === "" || normalize(ingredient.name).includes(normalize(pickerQuery))),
  );

  const markDex = (slug: string) => {
    setDexOwned((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  };

  const addDexPasted = () => {
    const parsed = parseDroidList(dexPaste);
    const found = [...Object.keys(parsed.counts)];
    for (const name of parsed.fusionOnly) {
      const slug = NAME_LOOKUP[normalize(name)];
      if (slug && !found.includes(slug)) found.push(slug);
    }
    if (found.length > 0) {
      setDexOwned((prev) => {
        const next = [...prev];
        for (const slug of found) {
          if (!next.includes(slug)) next.push(slug);
        }
        return next;
      });
      setDexPaste("");
    }
    const notes: string[] = [];
    if (found.length > 0) notes.push(`Marked ${found.length} in your Scourgedex.`);
    if (parsed.unknown.length > 0) notes.push(`Not recognized: ${parsed.unknown.join(", ")}`);
    if (found.length === 0 && notes.length === 0) notes.push("Type or paste droid names first.");
    setDexNote(notes.join(" · "));
  };

  const addPasted = () => {
    const parsed = parseDroidList(pasteText);
    const keys = Object.keys(parsed.counts);
    if (keys.length > 0) {
      for (const key of keys) setCount(key, (inventory[key] ?? 0) + parsed.counts[key]);
      setPasteText("");
    }
    const notes: string[] = [];
    if (parsed.unknown.length > 0) notes.push(`Not recognized: ${parsed.unknown.join(", ")}`);
    if (parsed.fusionOnly.length > 0) notes.push(`Fusion droids aren't recipe ingredients, so they were skipped: ${parsed.fusionOnly.join(", ")}`);
    if (keys.length === 0 && notes.length === 0) notes.push("Type or paste droid names first.");
    setPasteNote(notes.join(" · "));
  };

  const copy = PAGE_COPY.planner;
  const droidexCount = BOOK.filter((droid) => droidex[droid.slug] !== undefined).length;
  const scourgedexMarked = dexFusions.length + dexIngredients.length;

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <MetricGrid>
        <MetricCard label="Droidex Progress" value={`${droidexCount}/101`} hint="Tiers recorded" progress={droidexCount / 101} />
        <MetricCard
          label="Scourgedex Progress"
          value={`${scourgedexMarked}/66`}
          hint={`${dexFusions.length}/28 fusions · ${dexIngredients.length}/38 ingredients`}
          progress={scourgedexMarked / 66}
        />
        <MetricCard label="Craftable Now" value={`${plan.recommended.length}`} hint="Optimal fusions from inventory" />
        <MetricCard label="Scourge On Hand" value={`${totalSelected}`} hint="Selected ingredient copies" />
      </MetricGrid>
      <Section heading="Step 1 — Already in My Scourgedex">
        <div className="split-head">
          <p>
            Scourgedex: {dexFusions.length}/28 Fusions · {dexIngredients.length}/38 Ingredients marked
          </p>
          <Button label={dexOpen ? "Collapse" : "Expand"} quiet onClick={() => setDexOpen((open) => !open)} />
        </div>
        {dexOpen ? (
          <div className="stack">
            <p>Check off every Scourge droid you have already submitted to your Scourgedex. Fusions you mark are left out of the craft suggestions.</p>
            <form
              className="paste-row"
              onSubmit={(event) => {
                event.preventDefault();
                addDexPasted();
              }}
            >
              <TextInput label="Type / Paste Dex List" value={dexPaste} onChange={setDexPaste} placeholder="e.g. AX-L, KL-NK, PZ, A-LT" />
              <Button label="Mark in Dex" type="submit" />
            </form>
            {dexNote !== "" ? <Note>{dexNote}</Note> : null}
            <div className="button-row">
              <Button
                label="Mark all ingredients in Dex"
                quiet
                onClick={() => setDexOwned((prev) => [...prev.filter((slug) => !INGREDIENT_SLUGS.includes(slug)), ...INGREDIENT_SLUGS])}
              />
              <Button
                label="Mark all fusions in Dex"
                quiet
                onClick={() => setDexOwned((prev) => [...prev.filter((slug) => !FUSION_SLUGS.includes(slug)), ...FUSION_SLUGS])}
              />
              <Button label="Clear Dex" quiet onClick={() => setDexOwned([])} />
            </div>
            <div className="toolbar">
              <Segmented label="Dex kind" value={dexKind} options={KIND_OPTIONS} onChange={setDexKind} />
              <TextInput label="Search Dex" value={dexQuery} onChange={setDexQuery} placeholder="Search all 66 droids" />
              <SelectField label="Rarity" value={dexRarity} options={RARITY_OPTIONS} onChange={setDexRarity} />
            </div>
            {dexList.length > 0 ? (
              <div className="card-grid card-grid--dex">
                {dexList.map((droid) => {
                  const checked = dexOwned.includes(droid.slug);
                  return (
                    <button
                      key={droid.slug}
                      type="button"
                      className={checked ? "dex-card is-on" : "dex-card"}
                      aria-pressed={checked}
                      onClick={() => toggleDex(droid.slug)}
                    >
                      <DroidPortrait slug={droid.slug} name={droid.name} rarity={droid.rarity} />
                      <span className="kicker">
                        {droid.rarity} · {droid.kind}
                      </span>
                      <span className={checked ? "mark is-on" : "mark"}>{checked ? "✓ In Dex" : "Not in Dex"}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section heading="Step 2 — Scourge Droids I Currently Have (Inventory)">
        <p>Add the Scourge droids you have, by typing a list or tapping them below. Each craft needs just 1 Scourge part in the left slot; the other two parts can be Stellar or Kyber.</p>
        <form
          className="paste-row"
          onSubmit={(event) => {
            event.preventDefault();
            addPasted();
          }}
        >
          <TextInput
            label="Type or paste your Scourge droids"
            value={pasteText}
            onChange={setPasteText}
            placeholder="e.g. 2x A-LT, PZ, MPH, Senate Hovercam"
          />
          <Button label="Add" type="submit" />
        </form>
        {pasteNote !== "" ? <Note>{pasteNote}</Note> : null}
        {selected.length > 0 ? (
          <div className="chips">
            <span>Your Selected Scourge Droids ({totalSelected}):</span>
            {selected.map((ingredient) => (
              <span key={ingredient.slug} className="chip">
                {inventory[ingredient.slug]}× {ingredient.name}
                <button type="button" aria-label={`Remove ${ingredient.name}`} onClick={() => setCount(ingredient.slug, 0)}>
                  ×
                </button>
              </span>
            ))}
            <Button label="Clear all" quiet onClick={clearInventory} />
          </div>
        ) : null}
        <div className="toolbar">
          <TextInput label="Find a droid" value={pickerQuery} onChange={setPickerQuery} placeholder="Search ingredient droids" />
          <SelectField label="Rarity" value={pickerRarity} options={RARITY_OPTIONS} onChange={setPickerRarity} />
        </div>
        {pickerList.length > 0 ? (
          <div className="card-grid card-grid--dex">
            {pickerList.map((ingredient) => (
              <PickerCard
                key={ingredient.slug}
                ingredient={ingredient}
                count={inventory[ingredient.slug] ?? 0}
                onToggle={() => setCount(ingredient.slug, (inventory[ingredient.slug] ?? 0) > 0 ? 0 : 1)}
                onDec={() => setCount(ingredient.slug, (inventory[ingredient.slug] ?? 0) - 1)}
                onInc={() => setCount(ingredient.slug, (inventory[ingredient.slug] ?? 0) + 1)}
              />
            ))}
          </div>
        ) : null}
      </Section>

      <Section heading="Step 2 — Optimal Crafts">
        {totalSelected === 0 ? (
          <p>Select or type the Scourge droids you have above to map your optimal fusions.</p>
        ) : plan.recommended.length > 0 ? (
          <div className="stack">
            {plan.recommended.map((craft) => (
              <CraftCard key={craft.recipe.slug} plan={craft} onHide={() => markDex(craft.recipe.slug)} />
            ))}
          </div>
        ) : (
          <p>None of your selected Scourge droids is an ingredient of a remaining fusion recipe. Unmark a fusion in your Scourgedex, or check the leftovers below.</p>
        )}
      </Section>

      {plan.extras.length > 0 ? (
        <Section heading="Extra Crafts via Fusion Preservation">
          <p>These recipes share a Scourge part that is already assigned above. Roll Fusion Preservation on that part to craft both.</p>
          <div className="stack">
            {plan.extras.map((extra) => (
              <ExtraCard key={extra.recipe.slug} extra={extra} onHide={() => markDex(extra.recipe.slug)} />
            ))}
          </div>
        </Section>
      ) : null}

      {plan.leftovers.length > 0 ? (
        <Section heading="Leftover / Unused Scourge Droids">
          <div className="leftovers">
            {plan.leftovers.map((leftover) => (
              <div key={leftover.slug} className="leftover">
                <DroidPortrait slug={leftover.slug} name={leftover.name} />
                <p>
                  {leftover.count}× · {leftover.badge}
                </p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {dexFusions.length > 0 ? (
        <Section heading={`Already in Dex (${dexFusions.length} fusions)`}>
          <p>These fusions are already submitted, so the planner skips them. Unmark one to bring it back into the suggestions.</p>
          <div className="leftovers">
            {dexFusions.map((slug) => (
              <div key={slug} className="leftover">
                <DroidPortrait slug={slug} name={DISPLAY_NAME[slug] ?? slug} />
                <Button label="Unmark" quiet onClick={() => setDexOwned((prev) => prev.filter((owned) => owned !== slug))} />
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section heading="Step 3 — Best Droids to Target for Fusion Preservation">
        <p>Fusion Preservation is a Rainbow trait, about 1 in 60 scans. A non-Iconic scan costs 3× the droid's blueprint cost in Credits, so scan the droid that covers the most missing Scourgedex entries for the least cost.</p>
        <Segmented label="Target scope" value={effectiveScope} options={SCOPE_OPTIONS} onChange={setTargetScope} />
        {targets.length > 0 ? (
          <div className="stack">
            {targets.map((target) => (
              <TargetRow key={target.slug} target={target} />
            ))}
          </div>
        ) : (
          <p>
            {effectiveScope === "inventory"
              ? "None of the Scourge droids in your inventory is needed by a fusion that is still missing from your Scourgedex. Switch to All Remaining Missing Fusions to plan future scans."
              : "Every fusion is already marked in your Scourgedex."}
          </p>
        )}
      </Section>
    </>
  );
}

function PickerCard({
  ingredient,
  count,
  onToggle,
  onDec,
  onInc,
}: {
  ingredient: IngredientInfo;
  count: number;
  onToggle: () => void;
  onDec: () => void;
  onInc: () => void;
}) {
  const selected = count > 0;
  return (
    <div className={selected ? "picker is-on" : "picker"}>
      <button type="button" className="picker-hit" aria-pressed={selected} onClick={onToggle}>
        <DroidPortrait slug={ingredient.slug} name={ingredient.name} rarity={ingredient.rarity} />
        <span className="kicker">{ingredient.rarity}</span>
      </button>
      {selected ? (
        <div className="stepper">
          <StepButton label="−" onClick={onDec} />
          <span className="count is-hot">{count}×</span>
          <StepButton label="+" onClick={onInc} />
        </div>
      ) : null}
    </div>
  );
}

function CraftCard({ plan, onHide }: { plan: CraftPlan; onHide: () => void }) {
  return (
    <article className={`recipe rarity-${plan.recipe.rarity.toLowerCase()}`}>
      <div className="recipe-line">
        <div className="recipe-result">
          <DroidPortrait slug={plan.recipe.slug} name={plan.recipe.name} rarity={plan.recipe.rarity} size="lg" showName={false} />
          <div>
            <p className="kicker">Scourge fusion</p>
            <h4>{plan.recipe.name}</h4>
            <p className="meta">
              {plan.recipe.rarity} · {plan.recipe.role}
            </p>
          </div>
        </div>
        <div className="equals" aria-hidden="true">
          =
        </div>
        <div className="ingredients">
          <MiniDroid slug={plan.left.slug} name={plan.left.name} caption="Left slot · Scourge" />
          {plan.others.map((slot, index) => (
            <div key={`${plan.recipe.slug}-o-${index}`} className="ingredient">
              <span className="plus">+</span>
              <MiniDroid slug={slot.slug} name={slot.name} caption="Stellar / Kyber" />
            </div>
          ))}
        </div>
        <Button label="Mark in Dex (hide)" quiet onClick={onHide} />
      </div>
      <p className="meta">Why this pick: {plan.why}</p>
      {plan.preservationNote ? <p className="preserve">{plan.preservationNote}</p> : null}
    </article>
  );
}

function MiniDroid({ slug, name, caption }: { slug: string; name: string; caption?: string }) {
  return (
    <div className="mini">
      <DroidPortrait slug={slug} name={name} />
      {caption ? <p className="kicker">{caption}</p> : null}
    </div>
  );
}

function ExtraCard({ extra, onHide }: { extra: ExtraPlan; onHide: () => void }) {
  return (
    <article className="extra">
      <DroidPortrait slug={extra.recipe.slug} name={extra.recipe.name} rarity={extra.recipe.rarity} showName={false} />
      <div>
        <h4>
          {extra.recipe.name} <span className="meta">· {extra.recipe.rarity} · {extra.recipe.role}</span>
        </h4>
        <p className="meta">Left slot: Scourge {extra.left.name} (kept from {extra.usedBy}) + {formatOthers(extra.others)}</p>
      </div>
      <Button label="Mark in Dex (hide)" quiet onClick={onHide} />
    </article>
  );
}

function formatOthers(slots: PlanSlot[]): string {
  return slots.map((slot) => `Stellar ${slot.name}`).join(" + ");
}

function TargetRow({ target }: { target: PreservationTarget }) {
  return (
    <article className={`target rarity-${target.rarity.toLowerCase()} tier-${target.tier === "Top Target" ? "top" : target.tier === "Worth Scanning" ? "mid" : "skip"}`}>
      <DroidPortrait slug={target.slug} name={target.name} rarity={target.rarity} showName={false} />
      <div>
        <p className="target-title">
          <strong>{target.name}</strong>
          <span>
            {target.rarity}
            {target.role ? ` · ${target.role}` : ""}
          </span>
          <span className="tier-label">· {target.tier}</span>
          {target.owned > 0 ? <span>· In Your Inventory ({target.owned}×)</span> : null}
        </p>
        <p className="meta">
          Entries 1 copy covers ({target.totalEntries}): {target.missingFusions.join(", ")}
          {target.needsOwnDex ? " + Own Scourgedex slot" : ""}
        </p>
        <p className="meta">{target.why}</p>
      </div>
    </article>
  );
}
