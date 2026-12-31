import type { Book } from "./types";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const DIACRITICS =
  "áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ";

/** Lowercase + strips Czech diacritics so search feels forgiving. */
export function normalize(value: string): string {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("cs-CZ").format(value || 0);
}

export function formatPages(pages: number): string {
  const n = pages || 0;
  if (n === 1) return "1 strana";
  if (n >= 2 && n <= 4) return `${formatNumber(n)} strany`;
  return `${formatNumber(n)} stran`;
}

export function formatBooks(count: number): string {
  const n = Math.abs(count);
  if (n === 1) return "1 kniha";
  if (n >= 2 && n <= 4) return `${count} knihy`;
  return `${count} knih`;
}

export function plural(count: number, one: string, few: string, many: string) {
  const n = Math.abs(count);
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

/** Last word of the author, used for "hledat podle příjmení autora". */
export function authorSurname(author: string): string {
  const trimmed = (author || "").trim();
  if (!trimmed) return "";
  const parts = trimmed.split(/\s+/);
  return parts[parts.length - 1] ?? "";
}

export function authorFirstNames(author: string): string {
  const parts = (author || "").trim().split(/\s+/);
  return parts.slice(0, -1).join(" ");
}

/**
 * Náhled knihy v detailu je VŽDY obálka – bez ohledu na to, jak je kniha
 * otočená na polici. Když kniha nemá fotku obálky (nebo se nenačte),
 * ukáže se vygenerovaná obálka s názvem a autorem – nikdy hřbet.
 */
export function detailPreviewBook(book: Book): Book {
  return { ...book, displayMode: "cover" };
}

export function bookSpineLabel(book: Book): string {
  return book.spineText?.trim() || book.title;
}

export function hashColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 360;
  }
  return `hsl(${hash} 45% 52%)`;
}

/** Simple, dependency-free string sanitizer for DB input. */
export function cleanText(value: unknown, max = 400): string {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

export function clampInt(value: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function isHexColor(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value.trim())
    ? value.trim()
    : fallback;
}

export type SearchFilters = {
  rating: number;
  tears: number;
  ebook: "all" | "yes" | "no";
  surname: string;
  author: string;
  genre: string;
};

export const EMPTY_FILTERS: SearchFilters = {
  rating: 0,
  tears: 0,
  ebook: "all",
  surname: "",
  author: "",
  genre: "",
};

/** Autoři seřazení abecedně podle příjmení, s počtem knížek. */
export function authorsWithCounts(
  books: Book[],
): { name: string; surname: string; count: number }[] {
  const counts = new Map<string, number>();
  books.forEach((book) => {
    const name = (book.author || "").trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, surname: authorSurname(name), count }))
    .sort(
      (a, b) =>
        normalize(a.surname).localeCompare(normalize(b.surname), "cs") ||
        normalize(a.name).localeCompare(normalize(b.name), "cs"),
    );
}

export function activeFilterCount(filters: SearchFilters): number {
  let count = 0;
  if (filters.rating > 0) count += 1;
  if (filters.tears > 0) count += 1;
  if (filters.ebook !== "all") count += 1;
  if (filters.surname.trim()) count += 1;
  if (filters.author.trim()) count += 1;
  if (filters.genre) count += 1;
  return count;
}

export function filterAndSearch(
  books: Book[],
  query: string,
  filters: SearchFilters,
): Book[] {
  const q = normalize(query);
  const surname = normalize(filters.surname);
  return books.filter((book) => {
    if (filters.rating > 0 && book.rating < filters.rating) return false;
    if (filters.tears > 0 && book.tears < filters.tears) return false;
    if (filters.ebook === "yes" && !book.isEbook) return false;
    if (filters.ebook === "no" && book.isEbook) return false;
    if (filters.genre && !book.genres.includes(filters.genre)) return false;
    if (surname && !normalize(book.author).includes(surname)) return false;
    if (filters.author && book.author.trim() !== filters.author) return false;
    if (!q) return true;
    const haystack = normalize(
      `${book.title} ${book.author} ${book.spineText ?? ""} ${book.year}`,
    );
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}

/** Suggests books while the title is being typed (prefix first, then partial). */
export function suggestBooks(books: Book[], query: string, limit = 6): Book[] {
  const q = normalize(query);
  if (!q) return [];
  const scored = books
    .map((book) => {
      const title = normalize(book.title);
      const author = normalize(book.author);
      let score = 0;
      if (title.startsWith(q)) score = 100;
      else if (title.split(/\s+/).some((word) => word.startsWith(q))) score = 80;
      else if (title.includes(q)) score = 60;
      else if (author.includes(q)) score = 40;
      else if (normalize(book.spineText ?? "").includes(q)) score = 20;
      return { book, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.book.title.localeCompare(b.book.title, "cs"));
  return scored.slice(0, limit).map((item) => item.book);
}

const DIACRITICS_REGEX = new RegExp(`[${DIACRITICS}]`, "g");
const ASCII_MAP: Record<string, string> = {
  á: "a", č: "c", ď: "d", é: "e", ě: "e", í: "i", ň: "n", ó: "o", ř: "r",
  š: "s", ť: "t", ú: "u", ů: "u", ý: "y", ž: "z",
};

/** slug used for the export filename */
export function slugify(value: string): string {
  return normalize(value)
    .replace(DIACRITICS_REGEX, (ch) => ASCII_MAP[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "barunky-knizni-archiv";
}
