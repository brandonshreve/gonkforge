import { useMemo, useState } from "react";
import { PAGE_COPY } from "../data/nav";
import { RARITIES, RARITY_OPTIONS, ROLE_OPTIONS } from "../data/lookups";
import { RECIPES } from "../data/recipes";
import type { Rarity, RarityFilter, Recipe, RoleFilter } from "../data/types";
import { normalize } from "../lib/normalize";
import { Button, Callout, Section, SelectField, TextInput } from "./Controls";
import { DroidPortrait } from "./DroidPortrait";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";

function matches(recipe: Recipe, query: string): boolean {
  const needle = normalize(query);
  if (needle === "") return true;
  if (normalize(recipe.name).includes(needle)) return true;
  return recipe.ingredients.some((ingredient) => normalize(ingredient.name).includes(needle));
}

export function FusionTab() {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<RarityFilter>("All");
  const [role, setRole] = useState<RoleFilter>("All");
  const filtered = useMemo(
    () => RECIPES.filter((recipe) => (rarity === "All" || recipe.rarity === rarity) && (role === "All" || recipe.role === role) && matches(recipe, query)),
    [query, rarity, role],
  );
  const isFiltered = query !== "" || rarity !== "All" || role !== "All";
  const rarityCount = new Set(filtered.map((recipe) => recipe.rarity)).size;
  const roleCount = new Set(filtered.map((recipe) => recipe.role)).size;
  const copy = PAGE_COPY.fusion;

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <MetricGrid>
        <MetricCard label="Fusion recipes" value={`${RECIPES.length}`} hint="Fusion-only droids" />
        <MetricCard label="Showing" value={`${filtered.length}`} hint={`of ${RECIPES.length} recipes`} progress={filtered.length / RECIPES.length} />
        <MetricCard label="Rarities in view" value={`${rarityCount}`} hint="Common through Mythic" />
        <MetricCard label="Classes in view" value={`${roleCount}`} hint="Worker, Astromech, Battle, Protocol" />
      </MetricGrid>
      <Section heading="Fusion rules">
        <Callout lead="Scourge fusions">
          <p>
            Slot order doesn't change which recipe matches. The result takes the lowest variant of the three inputs, and on a tie the left slot wins. Scourge and Stellar tie, so for a Scourge fusion put 1 Scourge part in the left slot and Stellar (or Kyber) parts in the other two.
          </p>
        </Callout>
        <p>These 28 droids only come from Fusion: they never spawn on the conveyor or drop from missions. Duplicates count, so a recipe like A-LT + A-LT + ECG needs two A-LTs.</p>
      </Section>
      <Section heading="Recipes">
        <div className="toolbar">
          <TextInput label="Search" value={query} onChange={setQuery} placeholder="Fusion droid or ingredient name" />
          <SelectField label="Rarity" value={rarity} options={RARITY_OPTIONS} onChange={setRarity} />
          <SelectField label="Class" value={role} options={ROLE_OPTIONS} onChange={setRole} />
          {isFiltered ? (
            <Button
              label="Clear filters"
              quiet
              onClick={() => {
                setQuery("");
                setRarity("All");
                setRole("All");
              }}
            />
          ) : null}
        </div>
        <p className="meta">
          Showing {filtered.length} of {RECIPES.length} recipes
        </p>
        {RARITIES.map((groupRarity) => {
          const group = filtered.filter((recipe) => recipe.rarity === groupRarity);
          if (group.length === 0) return null;
          return <RecipeGroup key={groupRarity} rarity={groupRarity} recipes={group} />;
        })}
      </Section>
    </>
  );
}

function RecipeGroup({ rarity, recipes }: { rarity: Rarity; recipes: Recipe[] }) {
  return (
    <div className="group">
      <h3 className={`rarity-heading rarity-${rarity.toLowerCase()}`}>
        {rarity}
        <span>
          {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
        </span>
      </h3>
      {recipes.map((recipe) => (
        <article key={recipe.slug} className={`recipe recipe-card rarity-${recipe.rarity.toLowerCase()}`}>
          <div className="recipe-result">
            <DroidPortrait slug={recipe.slug} name={recipe.name} rarity={recipe.rarity} size="lg" showName={false} />
            <div>
              <p className="kicker">Fusion droid</p>
              <h4>{recipe.name}</h4>
              <p className={`meta rarity-${recipe.rarity.toLowerCase()}`}>
                <span className="rarity-badge">{recipe.rarity}</span>
                <span>{recipe.role}</span>
              </p>
            </div>
          </div>
          <div className="equals" aria-hidden="true">
            =
          </div>
          <div className="ingredients">
            {recipe.ingredients.map((ingredient, index) => (
              <div key={`${recipe.slug}-${index}`} className="ingredient">
                {index > 0 ? <span className="plus">+</span> : null}
                <DroidPortrait slug={ingredient.slug} name={ingredient.name} />
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
