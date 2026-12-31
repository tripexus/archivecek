"use client";

import { useMemo, useState } from "react";
import type { Book, Series } from "@/lib/types";
import { GENRES, genreInfo } from "@/lib/types";
import { formatBooks, formatNumber, formatPages, plural } from "@/lib/utils";
import { CoverThumb } from "./BookVisual";
import { EmptyState, GenreChip, IconChart, IconHeart, SectionHeading, Stars, EmojiMeter } from "./ui";

const MONTHS = ["led", "úno", "bře", "dub", "kvě", "čvn", "čvc", "srp", "zář", "říj", "lis", "pro"];

function monthOf(book: Book): number | null {
  const source = book.dateTo ?? book.dateFrom;
  if (!source) return null;
  const month = Number(source.slice(5, 7));
  return month >= 1 && month <= 12 ? month - 1 : null;
}

export function ChartsView({
  books,
  seriesList,
}: {
  books: Book[];
  seriesList: Series[];
}) {
  const years = useMemo(() => {
    const set = new Set<number>([2024, 2025, 2026, 2027]);
    books.forEach((book) => set.add(book.year));
    return Array.from(set).sort((a, b) => a - b);
  }, [books]);

  const [scope, setScope] = useState<number | "all">("all");
  const scoped = useMemo(
    () => (scope === "all" ? books : books.filter((book) => book.year === scope)),
    [books, scope],
  );

  const totalPages = scoped.reduce((sum, book) => sum + book.pages, 0);
  const rated = scoped.filter((book) => book.rating > 0);
  const avgValue = rated.length
    ? rated.reduce((sum, book) => sum + book.rating, 0) / rated.length
    : 0;
  const avgRating = rated.length ? avgValue.toFixed(1).replace(".", ",") : "—";
  const totalTears = scoped.reduce((sum, book) => sum + book.tears, 0);
  const ebooks = scoped.filter((book) => book.isEbook).length;

  const yearStats = useMemo(
    () =>
      years.map((year) => {
        const items = books.filter((book) => book.year === year);
        return {
          year,
          count: items.length,
          pages: items.reduce((sum, book) => sum + book.pages, 0),
        };
      }),
    [books, years],
  );
  const maxYearCount = Math.max(1, ...yearStats.map((item) => item.count));
  const maxYearPages = Math.max(1, ...yearStats.map((item) => item.pages));

  const monthly = useMemo(() => {
    const values = Array.from({ length: 12 }, () => 0);
    scoped.forEach((book) => {
      const month = monthOf(book);
      if (month !== null) values[month] += book.pages;
    });
    return values;
  }, [scoped]);
  const maxMonthly = Math.max(1, ...monthly);
  const monthlyTotal = monthly.reduce((sum, value) => sum + value, 0);

  const genreStats = useMemo(() => {
    const counts = new Map<string, number>();
    scoped.forEach((book) =>
      book.genres.forEach((genre) => counts.set(genre, (counts.get(genre) ?? 0) + 1)),
    );
    return GENRES.filter((genre) => counts.has(genre.id))
      .map((genre) => ({ genre, count: counts.get(genre.id) ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [scoped]);
  const maxGenre = Math.max(1, ...genreStats.map((item) => item.count));

  const ratingStats = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((value) => ({
        value,
        count: scoped.filter((book) => book.rating === value).length,
      })),
    [scoped],
  );
  const maxRating = Math.max(1, ...ratingStats.map((item) => item.count));

  const tearful = useMemo(
    () =>
      scoped
        .filter((book) => book.tears > 0)
        .sort((a, b) => b.tears - a.tears || b.rating - a.rating)
        .slice(0, 3),
    [scoped],
  );

  const seriesStats = useMemo(
    () =>
      seriesList
        .map((series) => {
          const items = scoped.filter((book) => book.seriesId === series.id);
          return {
            series,
            count: items.length,
            pages: items.reduce((sum, book) => sum + book.pages, 0),
          };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 4),
    [seriesList, scoped],
  );
  const maxSeries = Math.max(1, ...seriesStats.map((item) => item.count));

  if (books.length === 0) {
    return (
      <div className="space-y-3">
        <SectionHeading eyebrow="Tvoje čísla" title="Graf" />
        <EmptyState
          icon={<IconChart size={24} />}
          title="Grafy se naplní knížkami"
          text="Přidej první knížku a grafy se rozsvítí."
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <SectionHeading eyebrow="Tvoje čísla" title="Graf" />
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setScope("all")}
          aria-pressed={scope === "all"}
          className={
            scope === "all"
              ? "btn rounded-full border border-[#f2dfa9]/70 bg-gradient-to-b from-[#f0d9a0] to-[#c49a3f] px-3 py-1 text-[12.5px] text-[#16351f]"
              : "btn rounded-full border border-gold/30 bg-wine-dark/40 px-3 py-1 text-[12.5px] text-gold-soft/94"
          }
        >
          Vše
        </button>
        {years.map((year) => (
          <button
            key={year}
            type="button"
            onClick={() => setScope(year)}
            aria-pressed={scope === year}
            className={
              scope === year
                ? "btn rounded-full border border-[#f2dfa9]/70 bg-gradient-to-b from-[#f0d9a0] to-[#c49a3f] px-3 py-1 text-[12.5px] text-[#16351f]"
                : "btn rounded-full border border-gold/30 bg-wine-dark/40 px-3 py-1 text-[12.5px] text-gold-soft/94"
            }
          >
            {year}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="card-wine px-3 py-2.5">
          <p className="eyebrow">Přečtené knížky</p>
          <p className="font-display text-[26px] leading-none font-semibold text-[#fbeac2]">
            {formatNumber(scoped.length)}
          </p>
          <p className="mt-0.5 text-[11px] text-gold-soft/84">
            {scope === "all" ? "za celou knihovnu" : `v roce ${scope}`}
          </p>
        </div>
        <div className="card-wine px-3 py-2.5">
          <p className="eyebrow">Stran celkem</p>
          <p className="font-display text-[26px] leading-none font-semibold text-[#fbeac2]">
            {formatNumber(totalPages)}
          </p>
          <p className="mt-0.5 text-[11px] text-gold-soft/84">
            {scoped.length ? `≈ ${formatNumber(Math.round(totalPages / scoped.length))} na knihu` : "—"}
          </p>
        </div>
        <div className="card-cream px-3 py-2.5">
          <p className="eyebrow text-[#6b5327]">Průměrné hodnocení</p>
          <p className="font-display text-[24px] leading-none font-semibold text-[#1e3d2b]">{avgRating}</p>
          <Stars value={Math.round(avgValue)} size={11} className="mt-0.5" />
        </div>
        <div className="card-cream px-3 py-2.5">
          <p className="eyebrow text-[#6b5327]">Slzičky a e-knihy</p>
          <p className="font-display text-[24px] leading-none font-semibold text-[#1e3d2b]">
            {formatNumber(totalTears)} 💧
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft/94">
            {ebooks} {plural(ebooks, "e-kniha", "e-knihy", "e-knih")}
          </p>
        </div>
      </div>

      <section className="card-cream p-3.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-[18px] font-semibold text-[#1e3d2b]">Knížky a strany po letech</h3>
          <span className="text-[11px] text-ink-soft/84">celkem</span>
        </div>
        <div className="mt-2.5 space-y-2.5">
          {yearStats.map((item) => (
            <div key={item.year}>
              <div className="flex items-baseline justify-between">
                <span className="font-display text-[14px] font-semibold text-[#7a4a2a]">{item.year}</span>
                <span className="text-[11.5px] text-ink-soft">
                  {formatBooks(item.count)} · {formatPages(item.pages)}
                </span>
              </div>
              <div className="mt-1 space-y-1">
                <div className="bar-track h-[7px]">
                  <div
                    className="bar-fill"
                    style={{ width: `${item.count ? Math.max(4, (item.count / maxYearCount) * 100) : 0}%` }}
                  />
                </div>
                <div className="bar-track h-[7px]">
                  <div
                    className="bar-fill bar-fill-wine"
                    style={{ width: `${item.pages ? Math.max(4, (item.pages / maxYearPages) * 100) : 0}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-ink-soft/94">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-full bg-gradient-to-r from-[#b9862f] to-[#f2dfa9]" /> knihy
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded-full bg-gradient-to-r from-[#2f5d3f] to-[#86b094]" /> strany
          </span>
        </div>
      </section>

      <section className="card-cream p-3.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-[18px] font-semibold text-[#1e3d2b]">
            Podle měsíců
          </h3>
          <span className="text-[11px] text-ink-soft/84">
            {scope === "all" ? "všechny roky" : scope} · {formatNumber(monthlyTotal)} str.
          </span>
        </div>
        <div className="mt-3 flex h-[112px] items-end gap-[3px]">
          {monthly.map((value, index) => (
            <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[9.5px] leading-none text-ink-soft">
                {value > 0 ? formatNumber(value) : ""}
              </span>
              <div
                className="month-col w-full"
                style={{ height: `${value > 0 ? Math.max(5, (value / maxMonthly) * 84) : 2}px` }}
                title={`${MONTHS[index]}: ${formatPages(value)}`}
              />
              <span className="text-[9.5px] leading-none text-ink-soft">{MONTHS[index]}</span>
            </div>
          ))}
        </div>
      </section>

      {genreStats.length > 0 ? (
        <section className="card-cream p-3.5">
          <h3 className="font-display text-[18px] font-semibold text-[#1e3d2b]">Nejčastější žánry</h3>
          <div className="mt-2.5 space-y-2">
            {genreStats.map(({ genre, count }) => (
              <div key={genre.id} className="flex items-center gap-2">
                <span className="w-[104px] shrink-0">
                  <GenreChip id={genre.id} small />
                </span>
                <div className="bar-track flex-1">
                  <div className="bar-fill" style={{ width: `${Math.max(5, (count / maxGenre) * 100)}%` }} />
                </div>
                <span className="w-5 shrink-0 text-right text-[11.5px] text-ink-soft">{count}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card-cream p-3.5">
        <h3 className="font-display text-[18px] font-semibold text-[#1e3d2b]">Rozložení hodnocení</h3>
        <div className="mt-2.5 space-y-2">
          {ratingStats.map((item) => (
            <div key={item.value} className="flex items-center gap-2">
              <span className="w-[58px] shrink-0 text-[12px] text-[#7a4a2a]">
                {item.value} ⭐
              </span>
              <div className="bar-track flex-1">
                <div
                  className="bar-fill"
                  style={{ width: `${item.count ? Math.max(5, (item.count / maxRating) * 100) : 0}%` }}
                />
              </div>
              <span className="w-5 shrink-0 text-right text-[11.5px] text-ink-soft">{item.count}</span>
            </div>
          ))}
        </div>
      </section>

      {seriesStats.length > 0 ? (
        <section className="card-cream p-3.5">
          <h3 className="font-display text-[18px] font-semibold text-[#1e3d2b]">Série podle počtu dílů</h3>
          <div className="mt-2.5 space-y-2">
            {seriesStats.map(({ series, count, pages }) => (
              <div key={series.id} className="flex items-center gap-2">
                <span className="w-[104px] shrink-0 truncate text-[12.5px] font-medium text-[#7a4a2a]">
                  {series.name}
                </span>
                <div className="bar-track flex-1">
                  <div
                    className="bar-fill bar-fill-wine"
                    style={{ width: `${count ? Math.max(5, (count / maxSeries) * 100) : 0}%` }}
                  />
                </div>
                <span className="w-[70px] shrink-0 text-right text-[11px] text-ink-soft">
                  {count} · {formatNumber(pages)} str.
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tearful.length > 0 ? (
        <section className="card-cream p-3.5">
          <h3 className="font-display flex items-center gap-1.5 text-[18px] font-semibold text-[#1e3d2b]">
            Nejsmutnější knížky <span aria-hidden="true">💧</span>
          </h3>
          <ul className="mt-2 space-y-2">
            {tearful.map((book, index) => (
              <li key={book.id} className="flex items-center gap-2.5">
                <span className="font-display w-4 shrink-0 text-[15px] font-semibold text-[#b9862f]">
                  {index + 1}
                </span>
                <CoverThumb book={book} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-ink">{book.title}</span>
                  <span className="block truncate text-[11px] text-ink-soft/94">
                    {book.author || "neznámý autor"} · {book.year}
                  </span>
                </span>
                <EmojiMeter value={book.tears} emoji="💧" size={12} dim={false} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="flex items-center justify-center gap-1.5 px-4 py-2 text-center text-[11.5px] text-gold-soft/79">
        <IconHeart size={11} className="text-[#f0d9a0]" />
        {genreStats.length > 0
          ? `Nejvíc čteš ${genreInfo(genreStats[0].genre.id).label.toLowerCase()}.`
          : "Každá stránka se počítá."}
      </p>
    </div>
  );
}
