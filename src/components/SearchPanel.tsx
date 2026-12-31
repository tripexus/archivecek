"use client";

import { useMemo, useState } from "react";
import type { Book } from "@/lib/types";
import { GENRES } from "@/lib/types";
import {
  activeFilterCount,
  cn,
  formatBooks,
  normalize,
  suggestBooks,
  type SearchFilters,
  EMPTY_FILTERS,
} from "@/lib/utils";
import { CoverThumb } from "./BookVisual";
import {
  IconChevron,
  IconClose,
  IconFilter,
  IconSearch,
  Stars,
} from "./ui";

export function SearchPanel({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  books,
  onPick,
  resultCount,
  placeholder = "Hledat knihu nebo autora…",
}: {
  query: string;
  onQueryChange: (value: string) => void;
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  books: Book[];
  onPick: (book: Book) => void;
  resultCount: number;
  placeholder?: string;
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => suggestBooks(books, query), [books, query]);
  const filterCount = activeFilterCount(filters);
  const open = focused && query.trim().length > 0 && suggestions.length > 0;

  const setFilter = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div
      className="rise-in relative z-20"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div className="card-cream px-2.5 py-2">
        <div className="flex items-center gap-2">
          <span className="pl-1 text-[#a9822f]">
            <IconSearch size={18} />
          </span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onFocus={() => setFocused(true)}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[14px] text-ink outline-none placeholder:text-[#b09a8a]"
            aria-label="Hledat v knihovně"
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Vymazat hledání"
              className="icon-btn h-7 w-7 text-ink-soft/84"
            >
              <IconClose size={15} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            aria-expanded={showFilters}
            className={cn(
              "btn h-9 shrink-0 rounded-full px-3 text-[12.5px]",
              filterCount > 0
                ? "bg-gradient-to-b from-[#2a5c40] to-[#123826] text-gold-soft"
                : "border-cream-line bg-[#f7ecd9] text-ink-soft",
            )}
          >
            <IconFilter size={15} />
            Filtry
            {filterCount > 0 ? (
              <span className="ml-0.5 rounded-full bg-gold-soft px-1.5 text-[11px] font-semibold text-[#16351f]">
                {filterCount}
              </span>
            ) : null}
          </button>
        </div>

        {showFilters ? (
          <div className="mt-2 space-y-2.5 border-t border-cream-line pt-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <p className="field-label mb-0">Hodnocení</p>
                <span className="text-[12px] font-semibold text-[#2f5d3f]">
                  {filters.rating > 0 ? `${filters.rating} ⭐` : "vše"}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                <FilterChip active={filters.rating === 0} onClick={() => setFilter("rating", 0)}>
                  Vše
                </FilterChip>
                {[1, 2, 3, 4, 5].map((value) => (
                  <FilterChip
                    key={value}
                    active={filters.rating === value}
                    onClick={() => setFilter("rating", filters.rating === value ? 0 : value)}
                    label={`${value} hvězdičky`}
                  >
                    <span className="font-semibold">{value}</span>
                    <span aria-hidden="true">⭐</span>
                  </FilterChip>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <p className="field-label mb-0">Slzičky</p>
                <span className="text-[12px] font-semibold text-[#2f5d3f]">
                  {filters.tears > 0 ? `${filters.tears} 💧` : "vše"}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                <FilterChip active={filters.tears === 0} onClick={() => setFilter("tears", 0)}>
                  Vše
                </FilterChip>
                {[1, 2, 3, 4, 5].map((value) => (
                  <FilterChip
                    key={value}
                    active={filters.tears === value}
                    onClick={() => setFilter("tears", filters.tears === value ? 0 : value)}
                    label={`${value} slzičky`}
                  >
                    <span className="font-semibold">{value}</span>
                    <span aria-hidden="true">💧</span>
                  </FilterChip>
                ))}
              </div>
            </div>

            <div>
              <p className="field-label mb-1">Formát</p>
              <div className="flex gap-1">
                {[
                  { value: "all", label: "Vše" },
                  { value: "yes", label: "📱 E-knihy" },
                  { value: "no", label: "📖 Papírové" },
                ].map((option) => (
                  <FilterChip
                    key={option.value}
                    active={filters.ebook === option.value}
                    onClick={() =>
                      setFilter("ebook", option.value as SearchFilters["ebook"])
                    }
                  >
                    {option.label}
                  </FilterChip>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="field-label mb-1" htmlFor="filter-surname">
                  Hledat příjmení
                </label>
                <input
                  id="filter-surname"
                  value={filters.surname}
                  onChange={(event) => setFilter("surname", event.target.value)}
                  placeholder="např. Austen"
                  className="input py-1.5 text-[13px]"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="field-label mb-1" htmlFor="filter-genre">
                  Žánr
                </label>
                <select
                  id="filter-genre"
                  value={filters.genre}
                  onChange={(event) => setFilter("genre", event.target.value)}
                  className="input py-1.5 text-[13px]"
                >
                  <option value="">Všechny žánry</option>
                  {GENRES.map((genre) => (
                    <option key={genre.id} value={genre.id}>
                      {genre.icon} {genre.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <p className="text-[12px] text-ink-soft/96">
                Nalezeno <strong className="text-[#2f5d3f]">{formatBooks(resultCount)}</strong>
              </p>
              {filterCount > 0 || query ? (
                <button
                  type="button"
                  onClick={() => {
                    onFiltersChange({ ...EMPTY_FILTERS });
                    onQueryChange("");
                  }}
                  className="text-[12px] text-[#2a5c40] underline decoration-dotted"
                >
                  Vyčistit vše
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {open ? (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-[#dcc49a] bg-[#fffaf1] shadow-[0_18px_30px_-16px_rgba(40,0,10,0.55)]">
          <p className="border-b border-cream-line px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ink-soft/84">
            Návrhy knížek
          </p>
          <ul className="max-h-[290px] overflow-y-auto">
            {suggestions.map((book) => (
              <li key={book.id}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setFocused(false);
                    onPick(book);
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors active:bg-[#f4e6d0]"
                >
                  <CoverThumb book={book} size={30} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-ink">
                      {highlight(book.title, query)}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink-soft/96">
                      {book.author || "neznámý autor"} · {book.year}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-0.5">
                    <Stars value={book.rating} size={10} />
                    <span className="text-[10.5px] text-ink-soft/84">
                      {book.pages} str. · {book.isEbook ? "e-kniha" : "kniha"}
                    </span>
                  </span>
                  <IconChevron size={14} className="-rotate-90 text-ink-soft/64" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={cn(
        "btn rounded-full border px-2 py-1 text-[12px]",
        active
          ? "border-[#9c7423] bg-gradient-to-b from-[#e6c47b] to-[#c49a3f] text-[#16351f]"
          : "border-cream-line bg-white/70 text-ink-soft",
      )}
    >
      {children}
    </button>
  );
}

function highlight(text: string, query: string) {
  const q = normalize(query);
  if (!q) return text;
  const normalized = normalize(text);
  const index = normalized.indexOf(q);
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-[#f3dfa8] px-0.5 text-[#1e3d2b]">
        {text.slice(index, index + q.length)}
      </mark>
      {text.slice(index + q.length)}
    </>
  );
}
