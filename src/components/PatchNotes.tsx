import { useMemo, useState } from "react";
import { PAGE_COPY } from "../data/nav";
import {
  GAME_PATCHES,
  PATCH_KIND_FILTERS,
  PATCH_NOTES_NOTE,
  filterPatches,
  latestNumberedPatch,
  type PatchKindFilter,
} from "../data/patches";
import { TRACKED_GAME_VERSION } from "../data/version";
import { BulletList, Callout, Note, Section, Segmented, TextInput } from "./Controls";
import { MetricCard, MetricGrid } from "./MetricCard";
import { PageHeader } from "./PageHeader";

const KIND_OPTIONS = PATCH_KIND_FILTERS.map((value) => ({ value, label: value }));

function kindLabel(kind: (typeof GAME_PATCHES)[number]["kind"]): string {
  if (kind === "hotfix") return "Hotfix";
  if (kind === "launch") return "Launch";
  return "Update";
}

export function PatchNotes() {
  const copy = PAGE_COPY.patches;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<PatchKindFilter>("All");
  const latest = latestNumberedPatch();
  const filtered = useMemo(() => filterPatches(GAME_PATCHES, query, kind), [kind, query]);
  const hotfixCount = GAME_PATCHES.filter((patch) => patch.kind === "hotfix").length;

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <MetricGrid>
        <MetricCard label="Latest patch" value={`v${TRACKED_GAME_VERSION}`} hint={latest.date} />
        <MetricCard label="Published notes" value={`${GAME_PATCHES.length}`} hint="Launch through the current patch" />
        <MetricCard label="Hotfixes" value={`${hotfixCount}`} hint="Smaller follow-up builds with public notes" />
        <MetricCard label="Showing" value={`${filtered.length}`} hint={query || kind !== "All" ? "Matches the current filters" : "Every published entry"} />
      </MetricGrid>

      <Section heading="Find a patch">
        <div className="patch-filters">
          <TextInput
            label="Search"
            value={query}
            onChange={setQuery}
            placeholder="Version, droid, or change"
          />
          <Segmented label="Type" value={kind} options={KIND_OPTIONS} onChange={setKind} />
        </div>
        <Note>{PATCH_NOTES_NOTE}</Note>
      </Section>

      {filtered.length === 0 ? (
        <Callout lead="No patches match">
          Try a version number such as 1.43.3, or a change such as Red Kyber or Super Rebirth.
        </Callout>
      ) : (
        <div className="patch-list">
          {filtered.map((patch) => (
            <article key={patch.version} className="patch-card" id={`patch-${patch.version}`}>
              <header className="patch-card-head">
                <div>
                  <p className="kicker">{patch.date}</p>
                  <h2>{patch.version === "Launch" ? "Launch" : `v${patch.version}`}</h2>
                  <p className="patch-title">{patch.title}</p>
                </div>
                <div className="patch-badges">
                  {patch.version === latest.version ? <span className="pill is-on">Latest</span> : null}
                  <span className="pill">{kindLabel(patch.kind)}</span>
                </div>
              </header>
              <BulletList items={patch.changes} />
              <p className="note">Source: {patch.source}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
