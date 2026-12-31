export type SpineFont = "serif" | "sans" | "script";
export type DisplayMode = "spine" | "cover";

export type Book = {
  id: number;
  title: string;
  author: string;
  pages: number;
  year: number;
  dateFrom: string | null;
  dateTo: string | null;
  isEbook: boolean;
  rating: number;
  flames: number;
  tears: number;
  genres: string[];
  coverImage: string | null;
  spineColor: string;
  spineTextColor: string;
  spineText: string;
  spineTextSize: number;
  spineFont: SpineFont;
  spineWeight: string;
  spineItalic: boolean;
  spineThickness: number;
  displayMode: DisplayMode;
  seriesId: number | null;
  seriesOrder: number | null;
  notes: string | null;
  createdAt: string;
};

export type Series = {
  id: number;
  name: string;
  shelfColor: string;
  labelColor: string;
  labelTextColor: string;
  labelFont: SpineFont;
  labelWeight: string;
  labelItalic: boolean;
  labelSize: number;
  note: string | null;
  createdAt: string;
};

export type BookInput = Omit<Book, "id" | "createdAt">;
export type SeriesInput = Omit<Series, "id" | "createdAt">;

export type GenreInfo = {
  id: string;
  label: string;
  icon: string;
  bg: string;
  text: string;
};

export const GENRES: GenreInfo[] = [
  { id: "horror", label: "Horror", icon: "💀", bg: "#cf3f36", text: "#fff6f4" },
  { id: "scifi", label: "Sci-Fi", icon: "🚀", bg: "#3f8fca", text: "#f2faff" },
  { id: "fantasy", label: "Fantasy", icon: "🦄", bg: "#8a5cd6", text: "#faf5ff" },
  { id: "romance", label: "Romance", icon: "💘", bg: "#e2609b", text: "#fff5f9" },
  { id: "thriller", label: "Thriller", icon: "🔪", bg: "#e0713a", text: "#fff8f3" },
  { id: "detective", label: "Detektivka", icon: "🕵️", bg: "#4f8d92", text: "#f1fbfb" },
  { id: "drama", label: "Drama", icon: "🎭", bg: "#6d68c9", text: "#f6f5ff" },
  { id: "historical", label: "Historický", icon: "🏰", bg: "#8a6a58", text: "#fdf7f2" },
  { id: "biography", label: "Biografie", icon: "🪶", bg: "#6f7fa1", text: "#f5f8ff" },
  { id: "poetry", label: "Poezie", icon: "🖋️", bg: "#e58aa8", text: "#fff7fa" },
  { id: "humor", label: "Humor", icon: "🤡", bg: "#e9b32c", text: "#4a3003" },
  { id: "feelgood", label: "Dobrodružný", icon: "🧭", bg: "#3f8f8a", text: "#f0fffd" },
  { id: "ya", label: "Young Adult", icon: "🌱", bg: "#a8c46a", text: "#2f3d13" },
  { id: "classic", label: "Klasika", icon: "🏛️", bg: "#c8cf69", text: "#363a10" },
  { id: "nonfiction", label: "Naučná", icon: "📚", bg: "#4aa3c7", text: "#f1fbff" },
  { id: "world", label: "Světová", icon: "🌍", bg: "#5a9bd5", text: "#f4faff" },
  { id: "czech", label: "Česká", icon: "🇨🇿", bg: "#c94b4b", text: "#fff5f5" },
  { id: "expert", label: "Odborná", icon: "📘", bg: "#7861bd", text: "#f8f5ff" },
  { id: "other", label: "Jiný", icon: "✨", bg: "#9c8b7a", text: "#fffaf4" },
];

export const GENRE_MAP: Record<string, GenreInfo> = Object.fromEntries(
  GENRES.map((g) => [g.id, g]),
);

export function genreInfo(id: string): GenreInfo {
  return (
    GENRE_MAP[id] ?? {
      id,
      label: id,
      icon: "✨",
      bg: "#9c8b7a",
      text: "#fffaf4",
    }
  );
}

export const SPINE_PALETTE = [
  "#f4c6cf",
  "#a8cfe0",
  "#a9dcc4",
  "#f3e6a2",
  "#c9b4e4",
  "#f7d3a8",
  "#f39ab2",
  "#b79d80",
  "#8d4a2b",
  "#b59a5b",
  "#7d3a4a",
  "#3f5a6b",
];

export const LABEL_PALETTE = [
  "#f6e6c8",
  "#e9c98a",
  "#d9a45a",
  "#c98f4a",
  "#8a5a2b",
  "#6a3b1c",
  "#fffaf2",
  "#e7dcc9",
];

export const SERIES_LABEL_FONTS: { id: SpineFont; label: string }[] = [
  { id: "serif", label: "Klasické písmo" },
  { id: "sans", label: "Moderní písmo" },
  { id: "script", label: "Rukopis" },
];

export const YEARS = [2024, 2025, 2026, 2027];

export const EMPTY_BOOK: BookInput = {
  title: "",
  author: "",
  pages: 0,
  year: 2026,
  dateFrom: null,
  dateTo: null,
  isEbook: false,
  rating: 0,
  flames: 0,
  tears: 0,
  genres: [],
  coverImage: null,
  spineColor: "#f4c6cf",
  spineTextColor: "#3d2118",
  spineText: "",
  spineTextSize: 13,
  spineFont: "serif",
  spineWeight: "700",
  spineItalic: false,
  spineThickness: 0,
  displayMode: "spine",
  seriesId: null,
  seriesOrder: null,
  notes: "",
};

export const EMPTY_SERIES: SeriesInput = {
  name: "",
  shelfColor: "#8a5a2b",
  labelColor: "#f6e6c8",
  labelTextColor: "#5a2a12",
  labelFont: "serif",
  labelWeight: "700",
  labelItalic: false,
  labelSize: 17,
  note: "",
};
