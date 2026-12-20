import { useMemo, useState } from "react";
import { BOOK } from "../data/book";
import {
  droidsOnPage,
  isFusionRelevant,
  SCOURGEDEX_COLUMNS,
  SCOURGEDEX_PAGE_COUNT,
  SCOURGEDEX_PAGE_SIZE,
} from "../data/scourgedex";
import type { BookDroid } from "../data/types";

type PageNumber = 1 | 2 | 3 | 4 | 5;

export function ScourgedexBoard({
  dexOwned,
  onToggle,
  onSetOwned,
}: {
  dexOwned: string[];
  onToggle: (slug: string) => void;
  onSetOwned: (next: string[] | ((prev: string[]) => string[])) => void;
}) {
  const [page, setPage] = useState<PageNumber>(1);
  const [allPages, setAllPages] = useState(false);
  const [fusionOnly, setFusionOnly] = useState(false);
  const owned = useMemo(() => new Set(dexOwned), [dexOwned]);
  const submitted = BOOK.filter((droid) => owned.has(droid.slug)).length;
  const pages = allPages ? ([1, 2, 3, 4, 5] as PageNumber[]) : [page];

  const setPageOwned = (ownedOnPage: boolean) => {
    const slugs = new Set(droidsOnPage(page).map((droid) => droid.slug));
    onSetOwned((prev) => {
      if (ownedOnPage) {
        const next = [...prev];
        for (const slug of slugs) {
          if (!next.includes(slug)) next.push(slug);
        }
        return next;
      }
      return prev.filter((slug) => !slugs.has(slug));
    });
  };

  return (
    <div className="scourge-board">
      <header className="scourge-board-head">
        <div className="scourge-submitted">
          <p className="scourge-submitted-label">Submitted</p>
          <p className="scourge-submitted-count">
            {submitted} / {BOOK.length}
          </p>
          <div
            className="scourge-submitted-bar"
            role="progressbar"
            aria-label="Scourgedex submitted"
            aria-valuemin={0}
            aria-valuemax={BOOK.length}
            aria-valuenow={submitted}
          >
            <span style={{ width: `${(submitted / BOOK.length) * 100}%` }} />
          </div>
        </div>

        <div className="scourge-title-block">
          <h3 className="scourge-title">Scourgedex</h3>
          <span className="scourge-eyes" aria-hidden="true">
            <span />
            <span />
          </span>
        </div>

        <div className="scourge-nav">
          <div className="scourge-pager">
            <button
              type="button"
              className="scourge-arrow"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((current) => (current > 1 ? ((current - 1) as PageNumber) : current))}
            >
              ‹
            </button>
            <p className="scourge-page-label">
              Page {page} / {SCOURGEDEX_PAGE_COUNT}
            </p>
            <button
              type="button"
              className="scourge-arrow"
              aria-label="Next page"
              disabled={page >= SCOURGEDEX_PAGE_COUNT}
              onClick={() =>
                setPage((current) => (current < SCOURGEDEX_PAGE_COUNT ? ((current + 1) as PageNumber) : current))
              }
            >
              ›
            </button>
          </div>
        </div>
      </header>

      <div className="scourge-tools">
        <button
          type="button"
          className={fusionOnly ? "scourge-tool is-on" : "scourge-tool"}
          aria-pressed={fusionOnly}
          onClick={() => setFusionOnly((value) => !value)}
        >
          Fusion-Relevant Only
        </button>
        <button
          type="button"
          className={allPages ? "scourge-tool is-on" : "scourge-tool"}
          aria-pressed={allPages}
          onClick={() => setAllPages((value) => !value)}
        >
          All Pages
        </button>
        <button type="button" className="scourge-tool" onClick={() => setPageOwned(true)}>
          Select Page
        </button>
        <button type="button" className="scourge-tool" onClick={() => setPageOwned(false)}>
          Clear Page
        </button>
      </div>

      <div className="scourge-pages">
        {pages.map((pageNumber) => (
          <ScourgePage
            key={pageNumber}
            page={pageNumber}
            owned={owned}
            fusionOnly={fusionOnly}
            showCaption={allPages}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}

function ScourgePage({
  page,
  owned,
  fusionOnly,
  showCaption,
  onToggle,
}: {
  page: PageNumber;
  owned: Set<string>;
  fusionOnly: boolean;
  showCaption: boolean;
  onToggle: (slug: string) => void;
}) {
  const droids = droidsOnPage(page);
  const slots: (BookDroid | null)[] = [...droids];
  while (slots.length < SCOURGEDEX_PAGE_SIZE) slots.push(null);

  return (
    <section className="scourge-page" aria-label={`Scourgedex page ${page} of ${SCOURGEDEX_PAGE_COUNT}`}>
      {showCaption ? (
        <p className="scourge-page-caption">
          Page {page} / {SCOURGEDEX_PAGE_COUNT}
        </p>
      ) : null}
      <div className="scourge-grid" style={{ ["--scourge-cols" as string]: String(SCOURGEDEX_COLUMNS) }}>
        {slots.map((droid, index) =>
          droid ? (
            <ScourgeTile
              key={droid.slug}
              droid={droid}
              selected={owned.has(droid.slug)}
              fusionRelevant={isFusionRelevant(droid.slug)}
              dimUnrelated={fusionOnly && !isFusionRelevant(droid.slug)}
              onToggle={onToggle}
            />
          ) : (
            <div key={`empty-${page}-${index}`} className="scourge-tile is-empty" aria-hidden="true" />
          ),
        )}
      </div>
    </section>
  );
}

function ScourgeTile({
  droid,
  selected,
  fusionRelevant,
  dimUnrelated,
  onToggle,
}: {
  droid: BookDroid;
  selected: boolean;
  fusionRelevant: boolean;
  dimUnrelated: boolean;
  onToggle: (slug: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const pictured = droid.hasPicture && !failed;
  const className = [
    "scourge-tile",
    selected ? "is-on" : "",
    fusionRelevant ? "is-relevant" : "",
    dimUnrelated ? "is-muted" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      aria-label={`${droid.name}${selected ? ", submitted to Scourgedex" : ", not submitted"}`}
      onClick={() => onToggle(droid.slug)}
    >
      <span className="scourge-tile-art">
        {pictured ? (
          <>
            <span
              className="scourge-tile-sil"
              style={{ ["--portrait" as string]: `url("/droids/${droid.slug}.png")` }}
            />
            <img
              src={`/droids/${droid.slug}.png`}
              alt=""
              width={96}
              height={96}
              decoding="async"
              onError={() => setFailed(true)}
            />
          </>
        ) : (
          <FallbackSilhouette />
        )}
      </span>
      {fusionRelevant ? <span className="scourge-tile-dot" aria-hidden="true" /> : null}
      <span className="scourge-tile-name">{droid.name}</span>
    </button>
  );
}

function FallbackSilhouette() {
  return (
    <svg className="scourge-fallback" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="18" y="10" width="28" height="20" rx="6" />
      <circle cx="26" cy="20" r="3.2" />
      <circle cx="38" cy="20" r="3.2" />
      <rect x="22" y="32" width="20" height="16" rx="4" />
      <rect x="14" y="34" width="7" height="12" rx="2.5" />
      <rect x="43" y="34" width="7" height="12" rx="2.5" />
      <rect x="24" y="49" width="6" height="8" rx="2" />
      <rect x="34" y="49" width="6" height="8" rx="2" />
    </svg>
  );
}
