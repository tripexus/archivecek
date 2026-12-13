import { db } from "@/db";
import { ensureSeed } from "@/lib/books-server";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * One-time setup for a fresh database (např. po nasazení na Vercel + Neon).
 * Vytvoří tabulky, pokud ještě neexistují, a naplní ukázkovou knihovnu.
 * Je bezpečné ho spustit opakovaně.
 */
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "series" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "shelf_color" text DEFAULT '#8a5a2b' NOT NULL,
    "label_color" text DEFAULT '#f6e6c8' NOT NULL,
    "label_text_color" text DEFAULT '#5a2a12' NOT NULL,
    "label_font" text DEFAULT 'serif' NOT NULL,
    "label_weight" text DEFAULT '700' NOT NULL,
    "label_italic" boolean DEFAULT false NOT NULL,
    "label_size" integer DEFAULT 17 NOT NULL,
    "note" text,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "books" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "author" text DEFAULT '' NOT NULL,
    "pages" integer DEFAULT 0 NOT NULL,
    "year" integer DEFAULT 2026 NOT NULL,
    "date_from" text,
    "date_to" text,
    "is_ebook" boolean DEFAULT false NOT NULL,
    "rating" integer DEFAULT 0 NOT NULL,
    "flames" integer DEFAULT 0 NOT NULL,
    "tears" integer DEFAULT 0 NOT NULL,
    "genres" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "cover_image" text,
    "spine_color" text DEFAULT '#d98ba3' NOT NULL,
    "spine_text_color" text DEFAULT '#3d2118' NOT NULL,
    "spine_text" text DEFAULT '' NOT NULL,
    "spine_text_size" integer DEFAULT 13 NOT NULL,
    "spine_font" text DEFAULT 'serif' NOT NULL,
    "spine_weight" text DEFAULT '700' NOT NULL,
    "spine_italic" boolean DEFAULT false NOT NULL,
    "spine_thickness" integer DEFAULT 0 NOT NULL,
    "display_mode" text DEFAULT 'spine' NOT NULL,
    "series_id" integer REFERENCES "series"("id") ON DELETE SET NULL,
    "series_order" integer,
    "notes" text,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
];

export async function GET() {
  try {
    for (const statement of STATEMENTS) {
      await db.execute(sql.raw(statement));
    }
    await ensureSeed();
    return Response.json({
      ok: true,
      message: "Databáze je připravená a ukázková knihovna nahrána.",
    });
  } catch (error) {
    console.error("Setup selhal", error);
    return Response.json(
      {
        ok: false,
        error: "Nastavení databáze se nepovedlo. Zkontroluj prosím proměnnou DATABASE_URL.",
      },
      { status: 500 },
    );
  }
}
