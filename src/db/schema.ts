import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const series = pgTable("series", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shelfColor: text("shelf_color").notNull().default("#8a5a2b"),
  labelColor: text("label_color").notNull().default("#f6e6c8"),
  labelTextColor: text("label_text_color").notNull().default("#5a2a12"),
  labelFont: text("label_font").notNull().default("serif"),
  labelWeight: text("label_weight").notNull().default("700"),
  labelItalic: boolean("label_italic").notNull().default(false),
  labelSize: integer("label_size").notNull().default(17),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull().default(""),
  pages: integer("pages").notNull().default(0),
  year: integer("year").notNull().default(2026),
  dateFrom: text("date_from"),
  dateTo: text("date_to"),
  isEbook: boolean("is_ebook").notNull().default(false),
  rating: integer("rating").notNull().default(0),
  flames: integer("flames").notNull().default(0),
  tears: integer("tears").notNull().default(0),
  genres: jsonb("genres").$type<string[]>().notNull().default([]),
  coverImage: text("cover_image"),
  spineColor: text("spine_color").notNull().default("#d98ba3"),
  spineTextColor: text("spine_text_color").notNull().default("#3d2118"),
  spineText: text("spine_text").notNull().default(""),
  spineTextSize: integer("spine_text_size").notNull().default(13),
  spineFont: text("spine_font").notNull().default("serif"),
  spineWeight: text("spine_weight").notNull().default("700"),
  spineItalic: boolean("spine_italic").notNull().default(false),
  spineThickness: integer("spine_thickness").notNull().default(0),
  displayMode: text("display_mode").notNull().default("spine"),
  seriesId: integer("series_id").references(() => series.id, {
    onDelete: "set null",
  }),
  seriesOrder: integer("series_order"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type BookRow = typeof books.$inferSelect;
export type SeriesRow = typeof series.$inferSelect;
