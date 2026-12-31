import { db } from "@/db";
import { books, series, type BookRow, type SeriesRow } from "@/db/schema";
import { asc, desc, sql } from "drizzle-orm";
import {
  EMPTY_BOOK,
  EMPTY_SERIES,
  GENRE_MAP,
  type Book,
  type BookInput,
  type DisplayMode,
  type Series,
  type SeriesInput,
  type SpineFont,
} from "./types";
import { clampInt, cleanText, isHexColor } from "./utils";

const FONTS: SpineFont[] = ["serif", "sans", "script"];
const MODES: DisplayMode[] = ["spine", "cover"];

export function rowToBook(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    pages: row.pages,
    year: row.year,
    dateFrom: row.dateFrom,
    dateTo: row.dateTo,
    isEbook: row.isEbook,
    rating: row.rating,
    flames: row.flames,
    tears: row.tears,
    genres: Array.isArray(row.genres) ? row.genres : [],
    coverImage: row.coverImage,
    spineColor: row.spineColor,
    spineTextColor: row.spineTextColor,
    spineText: row.spineText,
    spineTextSize: row.spineTextSize,
    spineFont: (FONTS.includes(row.spineFont as SpineFont) ? row.spineFont : "serif") as SpineFont,
    spineWeight: row.spineWeight === "400" ? "400" : "700",
    spineItalic: row.spineItalic,
    spineThickness: row.spineThickness,
    displayMode: (MODES.includes(row.displayMode as DisplayMode) ? row.displayMode : "spine") as DisplayMode,
    seriesId: row.seriesId,
    seriesOrder: row.seriesOrder,
    notes: row.notes,
    createdAt: row.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

export function rowToSeries(row: SeriesRow): Series {
  return {
    id: row.id,
    name: row.name,
    shelfColor: row.shelfColor,
    labelColor: row.labelColor,
    labelTextColor: row.labelTextColor,
    labelFont: (FONTS.includes(row.labelFont as SpineFont) ? row.labelFont : "serif") as SpineFont,
    labelWeight: row.labelWeight === "400" ? "400" : "700",
    labelItalic: row.labelItalic,
    labelSize: row.labelSize,
    note: row.note,
    createdAt: row.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

function sanitizeImage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 5_000_000) return null;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) return trimmed;
  if (/^\/[a-zA-Z0-9/_.-]+\.(png|jpe?g|webp|gif|svg)$/.test(trimmed)) return trimmed;
  // obálky nalezené přes Open Library (jen tato adresa, nic jiného z internetu)
  if (/^https:\/\/covers\.openlibrary\.org\/b\/id\/\d+-[SML]\.jpg$/.test(trimmed)) return trimmed;
  return null;
}

function parseDate(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return null;
  const date = new Date(`${value.trim()}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : value.trim();
}

export function parseBookInput(body: unknown): { ok: true; value: BookInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Chybí data knihy." };
  const raw = body as Record<string, unknown>;
  const title = cleanText(raw.title, 180);
  if (!title) return { ok: false, error: "Zadej prosím název knihy." };

  const dateFrom = parseDate(raw.dateFrom);
  const dateTo = parseDate(raw.dateTo);
  const yearFromDate = dateFrom ? Number(dateFrom.slice(0, 4)) : null;
  const year = clampInt(raw.year ?? yearFromDate ?? new Date().getFullYear(), 1900, 2100, 2026);
  const genres = Array.isArray(raw.genres)
    ? Array.from(
        new Set(
          raw.genres
            .filter((g): g is string => typeof g === "string" && Boolean(GENRE_MAP[g])),
        ),
      ).slice(0, 12)
    : [];

  const value: BookInput = {
    ...EMPTY_BOOK,
    title,
    author: cleanText(raw.author, 140),
    pages: clampInt(raw.pages, 0, 100000, 0),
    year,
    dateFrom,
    dateTo,
    isEbook: raw.isEbook === true,
    rating: clampInt(raw.rating, 0, 5, 0),
    flames: clampInt(raw.flames, 0, 5, 0),
    tears: clampInt(raw.tears, 0, 5, 0),
    genres,
    coverImage: sanitizeImage(raw.coverImage),
    spineColor: isHexColor(raw.spineColor, EMPTY_BOOK.spineColor),
    spineTextColor: isHexColor(raw.spineTextColor, EMPTY_BOOK.spineTextColor),
    spineText: cleanText(raw.spineText, 120),
    spineTextSize: clampInt(raw.spineTextSize, 8, 20, 13),
    spineFont: FONTS.includes(raw.spineFont as SpineFont) ? (raw.spineFont as SpineFont) : "serif",
    spineWeight: raw.spineWeight === "400" ? "400" : "700",
    spineItalic: raw.spineItalic === true,
    spineThickness: clampInt(raw.spineThickness, 14, 52, 0),
    displayMode: MODES.includes(raw.displayMode as DisplayMode) ? (raw.displayMode as DisplayMode) : "spine",
    seriesId: raw.seriesId == null ? null : clampInt(raw.seriesId, 1, 2_000_000_000, 0) || null,
    seriesOrder: raw.seriesOrder == null ? null : clampInt(raw.seriesOrder, 0, 999, 0),
    notes: cleanText(raw.notes, 4000),
  };
  return { ok: true, value };
}

export function parseSeriesInput(body: unknown): { ok: true; value: SeriesInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Chybí data série." };
  const raw = body as Record<string, unknown>;
  const name = cleanText(raw.name, 100);
  if (!name) return { ok: false, error: "Zadej prosím název série." };
  const value: SeriesInput = {
    ...EMPTY_SERIES,
    name,
    shelfColor: isHexColor(raw.shelfColor, EMPTY_SERIES.shelfColor),
    labelColor: isHexColor(raw.labelColor, EMPTY_SERIES.labelColor),
    labelTextColor: isHexColor(raw.labelTextColor, EMPTY_SERIES.labelTextColor),
    labelFont: FONTS.includes(raw.labelFont as SpineFont) ? (raw.labelFont as SpineFont) : "serif",
    labelWeight: raw.labelWeight === "400" ? "400" : "700",
    labelItalic: raw.labelItalic === true,
    labelSize: clampInt(raw.labelSize, 11, 28, 17),
    note: cleanText(raw.note, 500),
  };
  return { ok: true, value };
}

export async function getLibraryData(): Promise<{ books: Book[]; series: Series[] }> {
  try {
    await ensureSeed();
    const [bookRows, seriesRows] = await Promise.all([
      db.select().from(books).orderBy(desc(books.createdAt), desc(books.id)),
      db.select().from(series).orderBy(asc(series.name)),
    ]);
    return { books: bookRows.map(rowToBook), series: seriesRows.map(rowToSeries) };
  } catch (error) {
    console.error("Nepodařilo se načíst knihovnu", error);
    return { books: [], series: [] };
  }
}

export async function listBooks(): Promise<Book[]> {
  const rows = await db.select().from(books).orderBy(desc(books.createdAt), desc(books.id));
  return rows.map(rowToBook);
}

export async function listSeries(): Promise<Series[]> {
  const rows = await db.select().from(series).orderBy(asc(series.name));
  return rows.map(rowToSeries);
}

export async function createBook(input: BookInput): Promise<Book> {
  const [row] = await db.insert(books).values(input).returning();
  return rowToBook(row);
}

export async function updateBook(id: number, input: BookInput): Promise<Book | null> {
  const [row] = await db.update(books).set(input).where(sql`${books.id} = ${id}`).returning();
  return row ? rowToBook(row) : null;
}

export async function deleteBook(id: number): Promise<boolean> {
  const rows = await db.delete(books).where(sql`${books.id} = ${id}`).returning({ id: books.id });
  return rows.length > 0;
}

export async function createSeries(input: SeriesInput): Promise<Series> {
  const [row] = await db.insert(series).values(input).returning();
  return rowToSeries(row);
}

export async function updateSeries(id: number, input: SeriesInput): Promise<Series | null> {
  const [row] = await db.update(series).set(input).where(sql`${series.id} = ${id}`).returning();
  return row ? rowToSeries(row) : null;
}

export async function deleteSeries(id: number): Promise<boolean> {
  const rows = await db.delete(series).where(sql`${series.id} = ${id}`).returning({ id: series.id });
  return rows.length > 0;
}

type SeedBook = Partial<BookInput> & { title: string };

/** Ukázková knihovna – vysází se jen jednou, do prázdné databáze. */
export async function ensureSeed(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(918273)`);
    const [{ count }] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(books);
    if (count > 0) return;

    const [wiedzmin] = await tx
      .insert(series)
    .values({
      name: "Zaklínač",
      shelfColor: "#7a4a24",
      labelColor: "#f2dfb4",
      labelTextColor: "#4a2410",
      labelFont: "script",
      labelWeight: "700",
      labelItalic: true,
      labelSize: 20,
      note: "Sága o Geraltovi z Rivie",
    })
    .returning();

    const [bridgerton] = await tx
      .insert(series)
    .values({
      name: "Bridgertonovi",
      shelfColor: "#9c5c72",
      labelColor: "#fbe4ea",
      labelTextColor: "#6b2338",
      labelFont: "serif",
      labelWeight: "700",
      labelItalic: false,
      labelSize: 17,
      note: "Romantika z londýnské sezóny",
    })
    .returning();

  const seedBooks: SeedBook[] = [
    {
      title: "Zaklínač: Poslední přání",
      author: "Andrzej Sapkowski",
      pages: 388,
      year: 2024,
      dateFrom: "2024-01-12",
      dateTo: "2024-01-28",
      rating: 5,
      flames: 4,
      tears: 1,
      genres: ["fantasy", "world"],
      seriesId: wiedzmin.id,
      seriesOrder: 1,
      displayMode: "spine",
      spineColor: "#c9a227",
      spineTextColor: "#2c1a0c",
      spineText: "Poslední přání",
      spineFont: "script",
      spineItalic: true,
      spineTextSize: 12,
      spineThickness: 30,
      notes: "Geralt a Yennefer na prvním setkání. Sbírka povídek, která mě dostala.",
    },
    {
      title: "Zaklínač: Meč osudu",
      author: "Andrzej Sapkowski",
      pages: 412,
      year: 2025,
      dateFrom: "2025-02-02",
      dateTo: "2025-02-20",
      rating: 5,
      flames: 4,
      tears: 2,
      genres: ["fantasy"],
      seriesId: wiedzmin.id,
      seriesOrder: 2,
      displayMode: "spine",
      spineColor: "#b8752f",
      spineTextColor: "#2c1a0c",
      spineText: "Meč osudu",
      spineFont: "serif",
      spineWeight: "700",
      spineTextSize: 12,
      spineThickness: 32,
    },
    {
      title: "Zaklínač: Krev elfů",
      author: "Andrzej Sapkowski",
      pages: 320,
      year: 2026,
      dateFrom: "2026-01-08",
      dateTo: "2026-01-19",
      rating: 4,
      flames: 3,
      tears: 2,
      genres: ["fantasy", "drama"],
      seriesId: wiedzmin.id,
      seriesOrder: 3,
      displayMode: "spine",
      spineColor: "#8b4a6b",
      spineTextColor: "#fdeef6",
      spineText: "Krev elfů",
      spineFont: "serif",
      spineWeight: "700",
      spineItalic: false,
      spineTextSize: 12,
      spineThickness: 27,
    },
    {
      title: "Vévoda a já",
      author: "Julia Quinn",
      pages: 384,
      year: 2025,
      rating: 4,
      flames: 4,
      tears: 1,
      genres: ["romance", "historical"],
      seriesId: bridgerton.id,
      seriesOrder: 1,
      displayMode: "spine",
      spineColor: "#e79ab5",
      spineTextColor: "#5b1f33",
      spineText: "Vévoda a já",
      spineFont: "script",
      spineTextSize: 13,
      spineItalic: true,
      spineThickness: 29,
    },
    {
      title: "Nabídka gentlemana",
      author: "Julia Quinn",
      pages: 368,
      year: 2026,
      rating: 3,
      flames: 4,
      tears: 2,
      genres: ["romance"],
      seriesId: bridgerton.id,
      seriesOrder: 2,
      displayMode: "spine",
      spineColor: "#c9b4e4",
      spineTextColor: "#3a2358",
      spineText: "Nabídka gentlemana",
      spineFont: "script",
      spineTextSize: 12,
      spineItalic: true,
      spineThickness: 28,
    },
    {
      title: "Šógun",
      author: "James Clavell",
      pages: 1152,
      year: 2025,
      dateFrom: "2025-03-04",
      dateTo: "2025-04-19",
      rating: 5,
      flames: 3,
      tears: 3,
      genres: ["historical", "classic", "world"],
      coverImage: "/covers/sogun.jpg",
      displayMode: "cover",
      spineColor: "#3f2a24",
      spineText: "Šógun",
      spineTextColor: "#f4dfb2",
      spineThickness: 44,
      notes: "Cesta do Japonska, která mi změnila pohled na svět. Blackthornův příběh je nádherný.",
    },
    {
      title: "Kde zpívají raci",
      author: "Delia Owens",
      pages: 400,
      year: 2026,
      dateFrom: "2026-02-10",
      dateTo: "2026-02-22",
      rating: 5,
      flames: 2,
      tears: 5,
      genres: ["drama", "romance", "world"],
      coverImage: "/covers/raci.jpg",
      displayMode: "cover",
      spineColor: "#6f8f7b",
      spineText: "Kde zpívají raci",
      spineTextColor: "#f2fbf4",
      spineThickness: 30,
      notes: "Kya a její bažina. Brečela jsem u posledních padesáti stran.",
    },
    {
      title: "Pýcha a předsudek",
      author: "Jane Austen",
      pages: 432,
      year: 2024,
      dateFrom: "2024-11-05",
      dateTo: "2024-11-25",
      rating: 5,
      flames: 2,
      tears: 2,
      genres: ["classic", "romance"],
      coverImage: "/covers/pycha.jpg",
      displayMode: "cover",
      spineColor: "#c7a86a",
      spineText: "Pýcha a předsudek",
      spineTextColor: "#33240f",
      spineThickness: 31,
      notes: "Pan Darcy navždy. ❤",
    },
    {
      title: "Malé ženy",
      author: "Louisa May Alcott",
      pages: 512,
      year: 2024,
      dateFrom: "2024-06-01",
      dateTo: "2024-07-14",
      rating: 4,
      flames: 1,
      tears: 4,
      genres: ["classic", "drama"],
      displayMode: "spine",
      spineColor: "#a9dcc4",
      spineTextColor: "#1f4a3a",
      spineText: "Malé ženy",
      spineFont: "serif",
      spineTextSize: 13,
      spineThickness: 34,
    },
    {
      title: "Atomové návyky",
      author: "James Clear",
      pages: 288,
      year: 2026,
      dateFrom: "2026-03-01",
      dateTo: "2026-03-09",
      rating: 4,
      flames: 1,
      tears: 0,
      genres: ["expert", "nonfiction"],
      isEbook: true,
      displayMode: "spine",
      spineColor: "#a8cfe0",
      spineTextColor: "#123039",
      spineText: "Atomové návyky",
      spineFont: "sans",
      spineTextSize: 12,
      spineThickness: 26,
      notes: "E-kniha do tramvaje. Malé kroky, velké změny.",
    },
    {
      title: "Duna",
      author: "Frank Herbert",
      pages: 624,
      year: 2025,
      rating: 4,
      flames: 4,
      tears: 1,
      genres: ["scifi", "world"],
      displayMode: "spine",
      spineColor: "#e8b978",
      spineTextColor: "#43280c",
      spineText: "Duna",
      spineFont: "sans",
      spineTextSize: 15,
      spineThickness: 37,
      notes: "Arrakis. Písek, koření a politika.",
    },
  ];

    await tx.insert(books).values(
      seedBooks.map((book) => ({ ...EMPTY_BOOK, ...book } as BookInput)),
    );
  });
}
