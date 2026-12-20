import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { BOOK } from "../data/book";
import {
  droidsOnPage,
  isFusionRelevant,
  SCOURGEDEX_COLUMNS,
  SCOURGEDEX_PAGE_COUNT,
  SCOURGEDEX_PAGE_SIZE,
} from "../data/scourgedex";
import type { BookDroid } from "../data/types";
import { plannerMarkOf } from "../lib/plannerMark";

type PageNumber = 1 | 2 | 3 | 4 | 5;

export function ScourgedexBoard({
  dexOwned,
  inventory,
  onToggle,
  onCycle,
  onCountChange,
  onSetOwned,
  onResetSlugs,
}: {
  dexOwned: string[];
  inventory?: Record<string, number>;
  onToggle: (slug: string) => void;
  onCycle?: (slug: string, reset?: boolean) => void;
  onCountChange?: (slug: string, count: number) => void;
  onSetOwned: (next: string[] | ((prev: string[]) => string[])) => void;
  onResetSlugs?: (slugs: string[]) => void;
}) {
  const [page, setPage] = useState<PageNumber>(1);
  const [allPages, setAllPages] = useState(false);
  const [fusionOnly, setFusionOnly] = useState(false);
  const owned = useMemo(() => new Set(dexOwned), [dexOwned]);
  const submitted = BOOK.filter((droid) => owned.has(droid.slug)).length;
  const pages = allPages ? ([1, 2, 3, 4, 5] as PageNumber[]) : [page];
  const cycleMode = Boolean(onCycle);

  const setPageOwned = (ownedOnPage: boolean) => {
    const slugs = droidsOnPage(page).map((droid) => droid.slug);
    if (!ownedOnPage && onResetSlugs) {
      onResetSlugs(slugs);
      return;
    }
    const slugSet = new Set(slugs);
    onSetOwned((prev) => {
      if (ownedOnPage) {
        const next = [...prev];
        for (const slug of slugs) {
          if (!next.includes(slug)) next.push(slug);
        }
        return next;
      }
      return prev.filter((slug) => !slugSet.has(slug));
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

        {allPages ? (
          <div className="scourge-nav" aria-hidden="true" />
        ) : (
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
        )}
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

      {cycleMode ? (
        <p className="scourge-cycle-hint">
          Click once for Scourgedex, again for in base, a third time to reset. Shift-click or long-press also resets.
        </p>
      ) : null}

      <div className="scourge-pages">
        {pages.map((pageNumber) => (
          <ScourgePage
            key={pageNumber}
            page={pageNumber}
            owned={owned}
            inventory={inventory}
            fusionOnly={fusionOnly}
            showCaption={allPages}
            onToggle={onToggle}
            onCycle={onCycle}
            onCountChange={onCountChange}
          />
        ))}
      </div>
    </div>
  );
}

function ScourgePage({
  page,
  owned,
  inventory,
  fusionOnly,
  showCaption,
  onToggle,
  onCycle,
  onCountChange,
}: {
  page: PageNumber;
  owned: Set<string>;
  inventory?: Record<string, number>;
  fusionOnly: boolean;
  showCaption: boolean;
  onToggle: (slug: string) => void;
  onCycle?: (slug: string, reset?: boolean) => void;
  onCountChange?: (slug: string, count: number) => void;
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
              count={inventory?.[droid.slug] ?? 0}
              fusionRelevant={isFusionRelevant(droid.slug)}
              dimUnrelated={fusionOnly && !isFusionRelevant(droid.slug)}
              onToggle={onToggle}
              onCycle={onCycle}
              onCountChange={onCountChange}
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
  count,
  fusionRelevant,
  dimUnrelated,
  onToggle,
  onCycle,
  onCountChange,
}: {
  droid: BookDroid;
  selected: boolean;
  count: number;
  fusionRelevant: boolean;
  dimUnrelated: boolean;
  onToggle: (slug: string) => void;
  onCycle?: (slug: string, reset?: boolean) => void;
  onCountChange?: (slug: string, count: number) => void;
}) {
  const mark = plannerMarkOf(selected, count);
  const lit = mark !== "empty";
  const className = [
    "scourge-tile",
    lit ? "is-on" : "",
    mark === "base" ? "is-base" : "",
    fusionRelevant ? "is-relevant" : "",
    dimUnrelated ? "is-muted" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const status =
    count > 0 && selected
      ? `, submitted to Scourgedex, ${count} in base`
      : count > 0
        ? `, ${count} in base, not submitted`
        : selected
          ? ", submitted to Scourgedex"
          : ", not submitted";

  const pressTimer = useRef<number | null>(null);
  const longPressed = useRef(false);

  const resetFromEvent = (event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) =>
    event.shiftKey || event.altKey || event.metaKey || event.ctrlKey;

  const activate = (reset: boolean) => {
    if (onCycle) {
      onCycle(droid.slug, reset);
      return;
    }
    onToggle(droid.slug);
  };

  const clearPress = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const startPress = (event: PointerEvent<HTMLDivElement>) => {
    if (!onCycle || event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".scourge-tile-stepper")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    longPressed.current = false;
    clearPress();
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      activate(true);
    }, 500);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={className}
      aria-pressed={lit}
      aria-label={`${droid.name}${status}`}
      onPointerDown={startPress}
      onPointerUp={clearPress}
      onPointerCancel={clearPress}
      onContextMenu={(event) => {
        if (onCycle) event.preventDefault();
      }}
      onClick={(event) => {
        if (longPressed.current) {
          event.preventDefault();
          longPressed.current = false;
          return;
        }
        activate(resetFromEvent(event));
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate(resetFromEvent(event));
        }
      }}
    >
      <span className="scourge-tile-art">
        <span
          className="scourge-tile-sil"
          style={{ ["--portrait" as string]: `url("/droids/${droid.slug}.png")` }}
        />
        <img src={`/droids/${droid.slug}.png`} alt="" width={96} height={96} decoding="async" />
        {mark === "base" && onCountChange ? (
          <span className="scourge-tile-stepper">
            <button
              type="button"
              aria-label={`Decrease ${droid.name} in base`}
              onClick={(event) => {
                event.stopPropagation();
                onCountChange(droid.slug, count - 1);
              }}
            >
              −
            </button>
            <span>{count}×</span>
            <button
              type="button"
              aria-label={`Increase ${droid.name} in base`}
              onClick={(event) => {
                event.stopPropagation();
                onCountChange(droid.slug, count + 1);
              }}
            >
              +
            </button>
          </span>
        ) : mark === "base" ? (
          <span className="scourge-tile-base" aria-hidden="true">
            {count}×
          </span>
        ) : null}
      </span>
      {fusionRelevant ? <span className="scourge-tile-dot" aria-hidden="true" /> : null}
      <span className="scourge-tile-name">{droid.name}</span>
    </div>
  );
}
