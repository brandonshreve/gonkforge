import { useMemo, useState } from "react";
import { BOOK } from "../data/book";
import { INGREDIENTS } from "../data/ingredients";
import { DISPLAY_NAME, FUSION_SLUGS, INGREDIENT_SLUGS, NAME_LOOKUP } from "../data/lookups";
import { PAGE_COPY } from "../data/nav";
import type { TargetScope } from "../data/types";
import type { ProgressController } from "../hooks/useProgress";
import { normalize } from "../lib/normalize";
import { parseDroidList } from "../lib/parse";
import { planCrafts, type CraftPlan, type ExtraPlan, type OnHandSubmit, type PlanSlot } from "../lib/planner";
import { rankPreservationTargets, type PreservationTarget } from "../lib/ranking";
import { Button, Callout, Note, Section, Segmented, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";
import { ScourgedexBoard } from "./ScourgedexBoard";

const SCOPE_OPTIONS: { value: TargetScope; label: string }[] = [
  { value: "inventory", label: "My Current Scourge Inventory" },
  { value: "all", label: "All Remaining Missing Fusions" },
];

export function PlannerTab({ progress }: { progress: ProgressController }) {
  const { droidex, dexOwned, inventory, toggleDex, setDexOwned, setCount, cycleMark, resetMarks, submitToDex } = progress;
  const [pasteText, setPasteText] = useState("");
  const [pasteNote, setPasteNote] = useState("");
  const [dexOpen, setDexOpen] = useState(true);
  const [dexPaste, setDexPaste] = useState("");
  const [dexNote, setDexNote] = useState("");
  const [targetScope, setTargetScope] = useState<TargetScope | "auto">("auto");

  const plan = useMemo(() => planCrafts(inventory, dexOwned, dexOwned), [inventory, dexOwned]);
  const dexFusions = FUSION_SLUGS.filter((slug) => dexOwned.includes(slug));
  const dexIngredients = INGREDIENT_SLUGS.filter((slug) => dexOwned.includes(slug));
  const selected = INGREDIENTS.filter((ingredient) => (inventory[ingredient.slug] ?? 0) > 0);
  const inBase = BOOK.filter((droid) => (inventory[droid.slug] ?? 0) > 0);
  const totalSelected = selected.reduce((sum, ingredient) => sum + (inventory[ingredient.slug] ?? 0), 0);
  const baseCopies = inBase.reduce((sum, droid) => sum + (inventory[droid.slug] ?? 0), 0);
  const effectiveScope: TargetScope = targetScope === "auto" ? (totalSelected > 0 ? "inventory" : "all") : targetScope;
  const targets = useMemo(
    () => rankPreservationTargets(dexOwned, inventory, effectiveScope),
    [dexOwned, inventory, effectiveScope],
  );
  const markDex = (slug: string) => {
    setDexOwned((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  };

  const addDexPasted = () => {
    const parsed = parseDroidList(dexPaste);
    const found = [...Object.keys(parsed.counts)];
    for (const name of [...parsed.fusionOnly, ...parsed.bookOnly]) {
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
    const counts = { ...parsed.counts };
    for (const name of [...parsed.fusionOnly, ...parsed.bookOnly]) {
      const slug = NAME_LOOKUP[normalize(name)];
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    }
    const keys = Object.keys(counts);
    if (keys.length > 0) {
      for (const key of keys) setCount(key, (inventory[key] ?? 0) + counts[key]);
      setDexOwned((prev) => {
        const next = [...prev];
        for (const slug of keys) {
          if (!next.includes(slug)) next.push(slug);
        }
        return next;
      });
      setPasteText("");
    }
    const notes: string[] = [];
    if (keys.length > 0) notes.push(`Marked ${keys.length} in base.`);
    if (parsed.unknown.length > 0) notes.push(`Not recognized: ${parsed.unknown.join(", ")}`);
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
        <MetricCard
          label="Ready to Submit"
          value={`${plan.readyToSubmit.length}`}
          hint="Unsubmitted fusion droids already in base"
        />
        <MetricCard
          label="Hold for Fusion"
          value={`${plan.holdForFusion.length}`}
          hint="Unsubmitted copies needed for a remaining craft"
        />
      </MetricGrid>
      <Section heading="Step 1 — Scourgedex and Base">
        <div className="split-head">
          <p>
            Scourgedex: {dexFusions.length}/28 Fusions · {dexIngredients.length}/38 Ingredients marked
            {baseCopies > 0 ? ` · ${baseCopies} in base` : ""}
          </p>
          <Button label={dexOpen ? "Collapse" : "Expand"} quiet onClick={() => setDexOpen((open) => !open)} />
        </div>
        {dexOpen ? (
          <div className="stack">
            <p>Tap a droid once to mark it in your Scourgedex, again to mark it in your base, and a third time to reset it. On a computer, Shift-click also resets. On a phone, long-press resets. Submitted droids light up in Scourge purple. Droids in your base keep the full picture and show a count. Fusions you mark, and fusion droids already sitting unsubmitted in your base, are left out of the craft suggestions.</p>
            <ScourgedexBoard
              dexOwned={dexOwned}
              inventory={inventory}
              onToggle={toggleDex}
              onCycle={cycleMark}
              onCountChange={setCount}
              onSetOwned={setDexOwned}
              onResetSlugs={resetMarks}
            />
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
            <form
              className="paste-row"
              onSubmit={(event) => {
                event.preventDefault();
                addPasted();
              }}
            >
              <TextInput
                label="Type / Paste Base List"
                value={pasteText}
                onChange={setPasteText}
                placeholder="e.g. 2x A-LT, PZ, MPH, Senate Hovercam"
              />
              <Button label="Mark in Base" type="submit" />
            </form>
            {pasteNote !== "" ? <Note>{pasteNote}</Note> : null}
            {inBase.length > 0 ? (
              <div className="chips">
                <span>In base ({baseCopies}):</span>
                {inBase.map((droid) => (
                  <span key={droid.slug} className="chip">
                    {inventory[droid.slug]}× {droid.name}
                    <button type="button" aria-label={`Remove ${droid.name}`} onClick={() => setCount(droid.slug, 0)}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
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
              <Button label="Clear Dex" quiet onClick={() => resetMarks()} />
            </div>
          </div>
        ) : null}
      </Section>

      {plan.readyToSubmit.length > 0 ? (
        <Section heading="Ready to Submit to Scourgedex">
          <p>These fusion droids are already sitting in your base and are not in the Scourgedex yet. Submit them instead of spending ingredients on a duplicate craft.</p>
          <div className="stack">
            {plan.readyToSubmit.map((item) => (
              <SubmitCard key={item.slug} item={item} action="Submit to Dex" onSubmit={() => submitToDex(item.slug)} />
            ))}
          </div>
        </Section>
      ) : null}

      {plan.safeToSubmit.length > 0 ? (
        <Section heading="Safe to Submit to Scourgedex">
          <p>These unsubmitted Scourge droids are on hand and either unused by remaining fusions or have a spare copy you can turn in now.</p>
          <div className="stack">
            {plan.safeToSubmit.map((item) => (
              <SubmitCard key={item.slug} item={item} action="Submit to Dex" onSubmit={() => submitToDex(item.slug)} />
            ))}
          </div>
        </Section>
      ) : null}

      {plan.holdForFusion.length > 0 ? (
        <Section heading="Unsubmitted — Hold for Fusion">
          <Callout lead="Hold for Fusion">
            Not in Scourgedex yet — hold for fusion and roll Fusion Preservation for a 2-for-1 (craft + submit both)!
          </Callout>
          <div className="stack">
            {plan.holdForFusion.map((item) => (
              <SubmitCard key={item.slug} item={item} hold />
            ))}
          </div>
        </Section>
      ) : null}

      <Section heading="Step 2 — Optimal Crafts">
        {totalSelected === 0 ? (
          <p>Click a Scourge ingredient twice on the board, or paste the droids in your base, to map your optimal fusions.</p>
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
      {plan.holdNote ? <p className="hold">{plan.holdNote}</p> : null}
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
        {extra.holdNote ? <p className="hold">{extra.holdNote}</p> : null}
      </div>
      <Button label="Mark in Dex (hide)" quiet onClick={onHide} />
    </article>
  );
}

function SubmitCard({
  item,
  action,
  onSubmit,
  hold = false,
}: {
  item: OnHandSubmit;
  action?: string;
  onSubmit?: () => void;
  hold?: boolean;
}) {
  return (
    <article className={`submit-card${hold ? " is-hold" : ""}`}>
      <DroidPortrait slug={item.slug} name={item.name} showName={false} />
      <div>
        <p className="target-title">
          <strong>{item.name}</strong>
          <span>
            {item.onHand}× on hand
            {item.kind === "fusion" ? " · Fusion" : item.kind === "ingredient" ? " · Ingredient" : ""}
          </span>
          {hold ? <span className="hold-badge">Unsubmitted — Hold for Fusion</span> : null}
          {!hold && item.kind !== "fusion" ? <span className="safe-badge">Safe to Submit</span> : null}
          {!hold && item.kind === "fusion" ? <span className="ready-badge">Ready to Submit</span> : null}
        </p>
        {item.neededBy.length > 0 ? <p className="meta">Needed by: {item.neededBy.join(", ")}</p> : null}
        <p className="meta">{item.note}</p>
      </div>
      {action && onSubmit ? <Button label={action} onClick={onSubmit} /> : null}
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
          {target.reasonBadge ? <span className="reason-badge">{target.reasonBadge}</span> : null}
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
