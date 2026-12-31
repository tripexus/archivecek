"use client";

import { useMemo, useState } from "react";
import type { Book, Series } from "@/lib/types";
import {
  EMPTY_FILTERS,
  filterAndSearch,
  formatBooks,
  formatPages,
  plural,
  type SearchFilters,
} from "@/lib/utils";
import { BookShelves, SeriesPlaque } from "./BookVisual";
import { SearchPanel } from "./SearchPanel";
import {
  EmptyState,
  IconEdit,
  IconPlus,
  IconSparkle,
  IconTrash,
  SectionHeading,
} from "./ui";

export function SeriesView({
  books,
  seriesList,
  onOpen,
  onAddSeries,
  onEditSeries,
  onDeleteSeries,
  onAddBook,
}: {
  books: Book[];
  seriesList: Series[];
  onOpen: (book: Book) => void;
  onAddSeries: () => void;
  onEditSeries: (series: Series) => void;
  onDeleteSeries: (series: Series) => Promise<void>;
  onAddBook: (seriesId: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const isFiltering =
    query.trim().length > 0 ||
    Object.values(filters).some((value) => value !== 0 && value !== "all" && value !== "");

  const matching = useMemo(() => filterAndSearch(books, query, filters), [books, query, filters]);
  const standalone = useMemo(
    () =>
      filterAndSearch(
        books.filter((book) => book.seriesId === null),
        query,
        filters,
      ),
    [books, query, filters],
  );

  const grouped = useMemo(
    () =>
      seriesList.map((series) => {
        const all = books
          .filter((book) => book.seriesId === series.id)
          .sort(
            (a, b) =>
              (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999) ||
              a.title.localeCompare(b.title, "cs"),
          );
        const shown = filterAndSearch(all, query, filters);
        return { series, all, shown };
      }),
    [books, seriesList, query, filters],
  );

  const totalSeriesBooks = books.filter((book) => book.seriesId !== null).length;

  return (
    <div className="space-y-3">
      <SectionHeading
        eyebrow="Příběhy, které pokračují"
        title="Série"
        right={
          <button type="button" onClick={onAddSeries} className="btn btn-gold px-3 py-1.5 text-[12.5px]">
            <IconPlus size={14} /> Nová série
          </button>
        }
      />

      <SearchPanel
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        onFiltersChange={setFilters}
        books={books}
        onPick={onOpen}
        resultCount={matching.length}
        placeholder="Hledat knihu nebo sérii…"
      />

      {isFiltering ? (
        <div className="card-wine flex items-center justify-between gap-2 px-3.5 py-2.5">
          <div>
            <p className="eyebrow">Hledání v sériích</p>
            <p className="font-display text-[18px] text-[#fbeac2]">
              {formatBooks(matching.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilters(EMPTY_FILTERS);
            }}
            className="btn btn-ghost px-3 py-1.5 text-[12.5px]"
          >
            Zrušit hledání
          </button>
        </div>
      ) : null}

      {seriesList.length === 0 && books.length > 0 ? (
        <EmptyState
          icon={<IconSparkle size={24} />}
          title="Zatím žádná série"
          text="Vytvoř sérii pro knížky, které mají víc dílů."
          action={
            <button type="button" onClick={onAddSeries} className="btn btn-wine px-4 py-2 text-[12.5px]">
              <IconPlus size={15} /> Vytvořit první sérii
            </button>
          }
        />
      ) : null}

      {grouped.map(({ series, all, shown }) => {
        const pages = all.reduce((sum, book) => sum + book.pages, 0);
        const visibleBooks = isFiltering ? shown : all;
        if (isFiltering && shown.length === 0) return null;
        return (
          <section key={series.id} className="card-cream p-3 pb-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <SeriesPlaque series={series} />
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  <span className="pill pill-cream">{plural(all.length, "1 díl", `${all.length} díly`, `${all.length} dílů`)}</span>
                  <span className="pill pill-cream">{formatPages(pages)}</span>
                </div>
                {series.note ? (
                  <p className="mt-1 line-clamp-2 text-[12px] text-ink-soft/96">{series.note}</p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onAddBook(series.id)}
                  aria-label={`Přidat knihu do série ${series.name}`}
                  className="icon-btn border border-[#d9c3a0] bg-white/70 text-[#8a5a2b]"
                >
                  <IconPlus size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onEditSeries(series)}
                  aria-label={`Upravit sérii ${series.name}`}
                  className="icon-btn border border-[#d9c3a0] bg-white/70 text-[#7a4a2a]"
                >
                  <IconEdit size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmId(confirmId === series.id ? null : series.id);
                  }}
                  aria-label={`Odebrat sérii ${series.name}`}
                  className="icon-btn border border-[#e3c3b6] bg-white/70 text-[#a5503a]"
                >
                  <IconTrash size={15} />
                </button>
              </div>
            </div>

            {confirmId === series.id ? (
              <div className="mt-2 rounded-xl border border-[#e0b4a6] bg-[#fbe9e3] px-3 py-2">
                <p className="text-[12.5px] text-[#8c2f1e]">
                  Odebrat sérii „{series.name}“? Knížky zůstanou v knihovně, jen ztratí svou poličku.
                </p>
                <div className="mt-1.5 flex gap-2">
                  <button
                    type="button"
                    disabled={deleting === series.id}
                    onClick={async () => {
                      setDeleting(series.id);
                      await onDeleteSeries(series);
                      setDeleting(null);
                      setConfirmId(null);
                    }}
                    className="btn bg-[#a5342a] px-3 py-1 text-[12px] text-white disabled:opacity-60"
                  >
                    Odebrat
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(null)}
                    className="btn btn-quiet px-3 py-1 text-[12px]"
                  >
                    Ponechat
                  </button>
                </div>
              </div>
            ) : null}

            <div className="mt-3">
              {visibleBooks.length > 0 ? (
                <BookShelves
                  books={visibleBooks}
                  onOpen={onOpen}
                  boardColor={series.shelfColor}
                />
              ) : (
                <div className="flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#dcc49a] bg-white/45 px-3 py-3 text-center">
                  <span aria-hidden="true">🌱</span>
                  <p className="text-[12.5px] text-ink-soft/96">
                    Polička je prázdná – přidej první díl.
                  </p>
                  <button
                    type="button"
                    onClick={() => onAddBook(series.id)}
                    className="btn btn-wine px-3 py-1 text-[12px]"
                  >
                    <IconPlus size={13} /> Přidat díl
                  </button>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {standalone.length > 0 || (!isFiltering && books.length > 0) ? (
        <section className="card-cream p-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5">
              <span aria-hidden="true" className="text-[15px]">🌿</span>
              <h3 className="font-display text-[18px] leading-none font-semibold text-[#1e3d2b]">
                Samostatné knížky
              </h3>
            </div>
            <span className="pill pill-cream">{formatBooks(standalone.length)}</span>
          </div>
          <div className="mt-3">
            {standalone.length > 0 ? (
              <BookShelves books={standalone} onOpen={onOpen} />
            ) : (
              <p className="rounded-xl border border-dashed border-[#dcc49a] bg-white/45 px-3 py-4 text-center text-[12.5px] text-ink-soft/96">
                Všechny knížky mají svou sérii. 🌸
              </p>
            )}
          </div>
        </section>
      ) : null}

      {isFiltering && matching.length === 0 ? (
        <EmptyState
          icon={<IconSparkle size={24} />}
          title="Žádná knížka nesedí"
          text="Zkus jiný název nebo vyčisti filtry."
        />
      ) : null}

      <p className="text-center text-[12px] text-gold-soft/79">
        {formatBooks(totalSeriesBooks)} v sériích · {seriesList.length}{" "}
        {plural(seriesList.length, "polička", "poličky", "poliček")}
      </p>
    </div>
  );
}
