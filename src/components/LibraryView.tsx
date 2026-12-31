"use client";

import { useMemo, useState } from "react";
import type { Book, Series } from "@/lib/types";
import {
  EMPTY_FILTERS,
  formatBooks,
  formatNumber,
  formatPages,
  filterAndSearch,
  type SearchFilters,
} from "@/lib/utils";
import { BookShelves } from "./BookVisual";
import { SearchPanel } from "./SearchPanel";
import {
  EmptyState,
  IconHeart,
  IconPlus,
  IconSparkle,
  SectionHeading,
} from "./ui";

export function LibraryView({
  books,
  seriesList,
  onOpen,
  onAdd,
}: {
  books: Book[];
  seriesList: Series[];
  onOpen: (book: Book) => void;
  onAdd: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);

  const visible = useMemo(() => filterAndSearch(books, query, filters), [books, query, filters]);
  const totalPages = useMemo(
    () => books.reduce((sum, book) => sum + (book.pages || 0), 0),
    [books],
  );
  const avgRating = useMemo(() => {
    const rated = books.filter((book) => book.rating > 0);
    if (!rated.length) return "—";
    return (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length)
      .toFixed(1)
      .replace(".", ",");
  }, [books]);

  const filteredPages = visible.reduce((sum, book) => sum + (book.pages || 0), 0);
  const isFiltering = query.trim().length > 0 || Object.values(filters).some((value) => value !== 0 && value !== "all" && value !== "");

  return (
    <div className="space-y-3">
      <div className="card-wine relative overflow-hidden px-4 py-3.5">
        <div className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-gold/10 blur-xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Knihovnička</p>
            <p className="font-display mt-0.5 flex items-center gap-1.5 text-[21px] leading-tight text-[#f7e3b0]">
              Ahoj Barunko <IconHeart size={14} className="text-[#f0d9a0]" />
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-[34px] leading-none font-semibold text-[#fff1cd]">
              {books.length}
            </p>
            <p className="text-[10.5px] uppercase tracking-[0.18em] text-gold-soft/84">knih</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <MiniStat label="Stran celkem" value={formatNumber(totalPages)} icon="📄" />
          <MiniStat label="Série" value={String(seriesList.length)} icon="🏛️" />
          <MiniStat label="Průměr ⭐" value={avgRating} icon="🌟" />
        </div>
      </div>

      <SearchPanel
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        onFiltersChange={setFilters}
        books={books}
        onPick={onOpen}
        resultCount={visible.length}
        placeholder="Hledat podle názvu, autora, roku…"
      />

      <button type="button" onClick={onAdd} className="btn btn-gold w-full py-3 text-[14.5px]">
        <IconPlus size={17} /> Přidat knihu
      </button>

      {books.length === 0 ? (
        <EmptyState
          icon={<IconSparkle size={24} />}
          title="Polička čeká na první knížku"
          text="Přidej první knížku do své knihovny."
          action={
            <button type="button" onClick={onAdd} className="btn btn-wine px-4 py-2 text-[12.5px]">
              <IconPlus size={15} /> Přidat první knihu
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<IconSparkle size={24} />}
          title="Nic jsme nenašli"
          text="Zkus jiný název nebo vyčisti filtry."
        />
      ) : (
        <section className="card-cream p-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5">
              <span aria-hidden="true" className="text-[15px]">📚</span>
              <h3 className="font-display text-[18px] leading-none font-semibold text-[#1e3d2b]">
                {isFiltering ? "Nalezené knížky" : "Všechny knížky"}
              </h3>
            </div>
            <div className="flex items-center gap-1">
              <span className="pill pill-cream">{formatBooks(visible.length)}</span>
              <span className="pill pill-cream">{formatPages(filteredPages)}</span>
            </div>
          </div>
          <div className="mt-3">
            <BookShelves books={visible} onOpen={onOpen} />
          </div>
        </section>
      )}
    </div>
  );
}

function MiniStat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-xl border border-gold/25 bg-black/15 px-2 py-1.5">
      <p className="flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-gold-soft/79">
        <span aria-hidden="true">{icon}</span>
        <span className="truncate">{label}</span>
      </p>
      <p className="font-display text-[16px] leading-tight font-semibold text-[#fbeac2]">{value}</p>
    </div>
  );
}

export function YearsView({
  books,
  selectedYear,
  onYearChange,
  onOpen,
  onAdd,
}: {
  books: Book[];
  selectedYear: number;
  onYearChange: (year: number) => void;
  onOpen: (book: Book) => void;
  onAdd: (year: number) => void;
}) {
  const years = useMemo(() => {
    const set = new Set<number>([2024, 2025, 2026, 2027]);
    books.forEach((book) => set.add(book.year));
    return Array.from(set).sort((a, b) => a - b);
  }, [books]);

  const yearBooks = useMemo(
    () =>
      books
        .filter((book) => book.year === selectedYear)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [books, selectedYear],
  );

  const pages = yearBooks.reduce((sum, book) => sum + book.pages, 0);
  const rated = yearBooks.filter((book) => book.rating > 0);
  const avg = rated.length
    ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1).replace(".", ",")
    : "—";
  const tears = yearBooks.reduce((sum, book) => sum + book.tears, 0);

  return (
    <div className="space-y-3">
      <SectionHeading eyebrow="Cesta časem" title="Roky" />
      <div className="grid grid-cols-4 gap-1.5">
        {years.map((year) => {
          const count = books.filter((book) => book.year === year).length;
          const active = year === selectedYear;
          return (
            <button
              key={year}
              type="button"
              onClick={() => onYearChange(year)}
              aria-pressed={active}
              className={
                active
                  ? "btn rounded-2xl border border-[#f2dfa9]/70 bg-gradient-to-b from-[#f0d9a0] to-[#c49a3f] px-1 py-2 text-[#16351f] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.7)]"
                  : "btn rounded-2xl border border-gold/30 bg-wine-dark/40 px-1 py-2 text-gold-soft/94"
              }
            >
              <span className="font-display text-[17px] leading-none font-semibold">{year}</span>
              <span className={active ? "text-[10px] text-[#6b4816]" : "text-[10px] text-gold-soft/74"}>
                {count} {count === 1 ? "kniha" : count < 5 ? "knihy" : "knih"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="card-wine flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="eyebrow">Rok {selectedYear}</p>
          <p className="font-display text-[26px] leading-tight font-semibold text-[#fbeac2]">
            {formatNumber(pages)} <span className="text-[13px] font-normal text-gold-soft/84">stran</span>
          </p>
          <p className="text-[11.5px] text-gold-soft/84">
            {formatBooks(yearBooks.length)} · průměr {avg} ⭐ · {tears} 💧
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-[30px] leading-none text-[#fff1cd]">{yearBooks.length}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-gold-soft/79">přečteno</p>
        </div>
      </div>

      <section className="card-cream p-3 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <span aria-hidden="true" className="text-[15px]">📅</span>
            <h3 className="font-display text-[18px] leading-none font-semibold text-[#1e3d2b]">
              Polička roku {selectedYear}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <span className="pill pill-cream">{formatBooks(yearBooks.length)}</span>
            <span className="pill pill-cream">{formatPages(pages)}</span>
          </div>
        </div>
        <div className="mt-3">
          {yearBooks.length > 0 ? (
            <BookShelves books={yearBooks} onOpen={onOpen} />
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[#dcc49a] bg-white/45 px-4 py-6 text-center">
              <span className="text-[20px]" aria-hidden="true">🕯️</span>
              <p className="text-[12.5px] text-ink-soft">
                V roce {selectedYear} je polička zatím prázdná.
                <br />
                Každý rok je nová kapitola.
              </p>
              <button
                type="button"
                onClick={() => onAdd(selectedYear)}
                className="btn btn-wine px-3.5 py-1.5 text-[12px]"
              >
                <IconPlus size={14} /> Přidat knihu do {selectedYear}
              </button>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
