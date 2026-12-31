/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Book, Series } from "@/lib/types";
import { cn } from "@/lib/utils";

const SANS_STACK = '"Jost", ui-sans-serif, system-ui, sans-serif';
const SERIF_STACK = '"Cormorant Garamond", Georgia, serif';
const SCRIPT_STACK = '"Cormorant Garamond", "Segoe Script", cursive';

export function fontStack(font: string): string {
  if (font === "sans") return SANS_STACK;
  if (font === "script") return SCRIPT_STACK;
  return SERIF_STACK;
}

export function spineWidth(book: Book): number {
  if (book.spineThickness && book.spineThickness > 0) {
    return Math.min(48, Math.max(16, book.spineThickness));
  }
  const fromPages = Math.round((book.pages || 200) / 20) + 12;
  return Math.min(44, Math.max(18, fromPages));
}

export function bookVisualWidth(book: Book): number {
  if (book.displayMode === "cover") return 76;
  return spineWidth(book);
}

function bookHeight(book: Book): number {
  const variant = ((book.id * 7 + (book.title?.length ?? 0)) % 3) * 4;
  return (book.displayMode === "cover" ? 122 : 116) + variant;
}

function spineLabel(book: Book): string {
  const text = book.spineText?.trim() || book.title || "Bez názvu";
  return text.length > 44 ? `${text.slice(0, 42)}…` : text;
}

export function Book3D({
  book,
  onOpen,
  size = "shelf",
  className,
  ariaLabel,
}: {
  book: Book;
  onOpen?: () => void;
  size?: "shelf" | "large" | "preview";
  className?: string;
  ariaLabel?: string;
}) {
  const isCover = book.displayMode === "cover";
  // Pamatujeme si jen adresu, která se nenačetla – po změně obálky se stav sám srovná.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const coverSrc =
    book.coverImage && book.coverImage !== failedSrc ? book.coverImage : null;
  const large = size === "large";
  const preview = size === "preview";
  const rawWidth = isCover
    ? large
      ? 128
      : preview
        ? 96
        : 76
    : spineWidth(book) * (large ? 1.7 : preview ? 1.4 : 1);
  const width = isCover ? rawWidth : Math.min(large ? 72 : preview ? 58 : 48, rawWidth);
  const height = large ? 188 : preview ? 146 : bookHeight(book);
  const label = spineLabel(book);
  const fontScale = large ? 1.35 : preview ? 1.2 : 1;

  const style = {
    "--bw": `${width}px`,
    "--bh": `${height}px`,
    "--spine-bg": book.spineColor,
    "--fs": `${Math.min(book.spineTextSize * fontScale, large ? 20 : 17)}px`,
  } as CSSProperties;

  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(isCover ? "book-cover" : "book-spine", className)}
      style={style}
      aria-label={ariaLabel ?? `${book.title} — ${book.author || "neznámý autor"}`}
      title={`${book.title}${book.author ? ` · ${book.author}` : ""}`}
    >
      {isCover ? (
        <>
          <span className="cover-face">
            {coverSrc ? (
              <img
                src={coverSrc}
                alt={`Obálka knihy ${book.title}`}
                loading="lazy"
                decoding="async"
                onError={() => setFailedSrc(coverSrc)}
              />
            ) : (
              <span className="cover-type" style={{ color: book.spineTextColor }}>
                <span className="cover-ornament" aria-hidden="true">
                  ✦
                </span>
                <span className="cover-title" style={{ fontFamily: SERIF_STACK }}>
                  {label}
                </span>
                <span className="cover-rule" aria-hidden="true" />
                <span className="cover-author">{book.author || "—"}</span>
              </span>
            )}
            <span className="cover-gloss" />
            <span className="cover-hinge" />
          </span>
          <span className="cover-pages" />
          {book.isEbook ? (
            <span className="absolute -top-1 right-0 rounded-full border border-[#f6e3b9]/60 bg-wine-dark/90 px-1 py-[1px] text-[8px] leading-none text-gold-soft">
              e
            </span>
          ) : null}
        </>
      ) : (
        <>
          <span
            className="spine-label"
            style={{
              fontFamily: fontStack(book.spineFont),
              color: book.spineTextColor,
              fontWeight: book.spineWeight === "400" ? 400 : 700,
              fontStyle: book.spineItalic ? "italic" : "normal",
              fontSize: "var(--fs)",
            }}
          >
            {label}
          </span>
          {book.isEbook ? (
            <span
              className="absolute bottom-[22px] left-1/2 -translate-x-1/2 rounded-full px-1 text-[7.5px] leading-tight"
              style={{ backgroundColor: book.spineTextColor, color: book.spineColor }}
            >
              e
            </span>
          ) : null}
        </>
      )}
    </button>
  );
}

function packRows(books: Book[], available: number): Book[][] {
  const rows: Book[][] = [];
  let current: Book[] = [];
  let used = 0;
  const gap = 6;
  for (const book of books) {
    const width = bookVisualWidth(book);
    const next = used + (current.length > 0 ? gap : 0) + width;
    if (current.length > 0 && next > available) {
      rows.push(current);
      current = [book];
      used = width;
    } else {
      current.push(book);
      used = next;
    }
  }
  if (current.length > 0) rows.push(current);
  return rows;
}

export function BookShelves({
  books,
  onOpen,
  reserve = 16,
  boardColor,
}: {
  books: Book[];
  onOpen: (book: Book) => void;
  reserve?: number;
  boardColor?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => setWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const rows = useMemo(
    () => packRows(books, Math.max(230, (width || 320) - reserve)),
    [books, width, reserve],
  );

  return (
    <div ref={ref} className="w-full">
      {rows.map((row, index) => (
        <div key={`shelf-${index}`} className={cn(index > 0 && "mt-4")}>
          <div className="shelf-scene">
            <div className="flex min-h-[136px] items-end justify-start gap-[6px] px-1 pb-[2px]">
              {row.map((book) => (
                <Book3D key={book.id} book={book} onOpen={() => onOpen(book)} />
              ))}
            </div>
            <div
              className="shelf-board"
              style={
                boardColor
                  ? {
                      background: `linear-gradient(180deg, ${boardColor} 0%, ${boardColor}cc 46%, #4a2a11 100%)`,
                    }
                  : undefined
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SeriesPlaque({ series, className }: { series: Series; className?: string }) {
  return (
    <span
      className={cn("shelf-plaque max-w-full", className)}
      style={{
        backgroundColor: series.labelColor,
        color: series.labelTextColor,
        fontFamily: fontStack(series.labelFont),
        fontWeight: series.labelWeight === "400" ? 400 : 700,
        fontStyle: series.labelItalic ? "italic" : "normal",
        fontSize: `${series.labelSize}px`,
        lineHeight: 1.15,
        borderColor: "rgba(70,40,15,0.25)",
      }}
    >
      <span className="truncate">{series.name}</span>
    </span>
  );
}

export function ShelfCard({
  header,
  books,
  onOpen,
  emptyText,
  className,
  boardColor,
}: {
  header: ReactNode;
  books: Book[];
  onOpen: (book: Book) => void;
  emptyText?: string;
  className?: string;
  boardColor?: string;
}) {
  return (
    <section className={cn("card-cream p-3 pb-4", className)}>
      {header}
      <div className="mt-2.5">
        {books.length > 0 ? (
          <BookShelves books={books} onOpen={onOpen} boardColor={boardColor} />
        ) : (
          <div className="flex min-h-[86px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#dcc49a] bg-white/45 px-3 py-4 text-center">
            <span className="text-[15px]">🌾</span>
            <p className="text-[12.5px] text-ink-soft/96">{emptyText ?? "Polička je zatím prázdná."}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function CoverThumb({ book, size = 46 }: { book: Book; size?: number }) {
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-[4px] shadow-[0_2px_5px_rgba(60,20,5,0.35)]"
      style={{ width: size, height: size * 1.45, backgroundColor: book.spineColor }}
    >
      {book.coverImage ? (
        <img
          src={book.coverImage}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <span
          className="font-display flex h-full w-full items-center justify-center px-1 text-center text-[8px] leading-tight font-semibold"
          style={{ color: book.spineTextColor }}
        >
          {book.title.slice(0, 24)}
        </span>
      )}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-black/30" />
    </span>
  );
}
