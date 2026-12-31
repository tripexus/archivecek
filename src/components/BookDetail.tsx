"use client";

import { useEffect, useState } from "react";
import type { Book, Series } from "@/lib/types";
import { paletteFromColor, paletteFromImage, type Palette } from "@/lib/color";
import { detailPreviewBook, formatNumber, formatPages } from "@/lib/utils";
import { Book3D } from "./BookVisual";
import type { CoverCandidate } from "@/app/api/covers/route";
import {
  GenreChip,
  IconCalendar,
  IconDownload,
  IconEdit,
  IconTrash,
  IconUser,
  Segmented,
  Sheet,
  Stars,
  EmojiMeter,
  IconCheck,
} from "./ui";

function daysBetween(from: string | null, to: string | null): number | null {
  if (!from || !to) return null;
  const start = new Date(`${from}T12:00:00`);
  const end = new Date(`${to}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return days > 0 ? days : null;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

export function BookDetailSheet({
  book,
  series,
  open,
  onClose,
  onEdit,
  onDelete,
  onToggleDisplay,
  onPickCover,
  deleting,
}: {
  book: Book | null;
  series: Series | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onToggleDisplay: (mode: Book["displayMode"]) => Promise<void>;
  onPickCover: (url: string) => Promise<void>;
  deleting?: boolean;
}) {
  const [palette, setPalette] = useState<Palette>(paletteFromColor("#c49a3f"));
  // Potvrzení smazání je vázané na konkrétní knihu, takže se samo srovná při přepnutí.
  const [confirmFor, setConfirmFor] = useState<number | null>(null);
  const [coverSearch, setCoverSearch] = useState<"idle" | "loading" | "done">("idle");
  const [candidates, setCandidates] = useState<CoverCandidate[]>([]);

  useEffect(() => {
    if (!open || !book) return;
    let active = true;
    const run = async () => {
      const result = book.coverImage
        ? await paletteFromImage(book.coverImage)
        : null;
      if (active) setPalette(result ?? paletteFromColor(book.spineColor));
    };
    void run();
    return () => {
      active = false;
    };
  }, [open, book]);

  if (!book) return null;

  const findCover = async () => {
    if (coverSearch === "loading") return;
    setCoverSearch("loading");
    try {
      const response = await fetch(
        `/api/covers?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}`,
      );
      const data = (await response.json()) as { covers?: CoverCandidate[] };
      setCandidates(data.covers ?? []);
    } catch {
      setCandidates([]);
    } finally {
      setCoverSearch("done");
    }
  };

  // Přepínač "Na polici" řídí jen poličku, náhled v detailu je vždy obálka.
  const previewBook: Book = detailPreviewBook(book);
  const confirm = confirmFor === book.id;

  const days = daysBetween(book.dateFrom, book.dateTo);
  const from = formatDate(book.dateFrom);
  const to = formatDate(book.dateTo);
  const avgPagesPerDay = days && book.pages ? Math.round(book.pages / days) : null;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={book.title}
      eyebrow={book.author || "Neznámý autor"}
      palette={palette}
      labelledBy="book-detail-title"
      footer={
        <div className="space-y-2">
          {confirm ? (
            <div className="rounded-2xl border border-[#e0b4a6] bg-[#fbe9e3] p-3">
              <p className="text-[12.5px] font-medium text-[#8c2f1e]">
                Opravdu odebrat „{book.title}“ z knihovny?
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => void onDelete()}
                  disabled={deleting}
                  className="btn flex-1 bg-[#a5342a] py-2 text-[12.5px] text-white disabled:opacity-60"
                >
                  <IconTrash size={14} /> {deleting ? "Odebírám…" : "Ano, odebrat"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmFor(null)}
                  className="btn btn-quiet flex-1 py-2 text-[12.5px]"
                >
                  Ponechat
                </button>
              </div>
            </div>
          ) : null}
          <div className="flex gap-2">
            <button type="button" onClick={onEdit} className="btn btn-gold flex-1 py-2.5 text-[13px]">
              <IconEdit size={15} /> Upravit
            </button>
            <button
              type="button"
              onClick={() => setConfirmFor(book.id)}
              className="btn btn-danger px-3.5 py-2.5 text-[13px]"
              aria-label="Odebrat knihu"
            >
              <IconTrash size={15} />
            </button>
          </div>
          <button type="button" onClick={onClose} className="btn btn-quiet w-full py-2.5 text-[13px]">
            Zavřít
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3.5">
          <div className="flex w-[132px] shrink-0 items-start justify-center">
            <div className="shelf-scene">
              <Book3D
                book={previewBook}
                size="large"
                ariaLabel={`Obálka knihy ${book.title}`}
              />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[22px] leading-tight font-semibold text-[#1e3d2b]">
              {book.title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-[#3f6b4a]">
              <IconUser size={13} /> {book.author || "neznámý autor"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-soft">
              <span className="pill pill-cream">📄 {formatPages(book.pages)}</span>
              <span className="pill pill-cream">
                <IconCalendar size={11} /> {book.year}
              </span>
              {book.isEbook ? <span className="pill pill-cream">📱 e-kniha</span> : null}
            </div>
            <div className="mt-2.5 space-y-1">
              <div className="flex items-center gap-2">
                <Stars value={book.rating} size={17} />
                <span className="text-[12px] text-ink-soft/94">{book.rating}/5</span>
              </div>
              <div className="flex items-center gap-2">
                <EmojiMeter value={book.flames} emoji="🔥" size={15} />
                <EmojiMeter value={book.tears} emoji="💧" size={15} />
              </div>
            </div>
          </div>
        </div>

        {!book.coverImage ? (
          <div className="rounded-xl border border-cream-line bg-white/70 p-2.5">
            <button
              type="button"
              onClick={() => void findCover()}
              disabled={coverSearch === "loading"}
              className="btn btn-wine w-full py-2 text-[12.5px] disabled:opacity-60"
            >
              <IconDownload size={14} />
              {coverSearch === "loading" ? "Hledám obálku…" : "Najít obálku online"}
            </button>
            {candidates.length > 0 ? (
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {candidates.map((candidate) => (
                  <button
                    key={candidate.coverId}
                    type="button"
                    onClick={() => {
                      setCandidates([]);
                      void onPickCover(candidate.url);
                    }}
                    aria-label={`Použít obálku: ${candidate.title}`}
                    className="shrink-0 overflow-hidden rounded-[4px] border-2 border-transparent shadow-[0_2px_6px_rgba(60,20,5,0.35)] transition active:scale-95 active:border-[#c49a3f]"
                    style={{ width: 52, height: 76 }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={candidate.url}
                      alt={candidate.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            ) : null}
            {coverSearch === "done" && candidates.length === 0 ? (
              <p className="mt-1.5 text-center text-[11.5px] text-ink-soft">
                Obálku se nepodařilo najít.
              </p>
            ) : null}
          </div>
        ) : null}

        {book.genres.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {book.genres.map((genre) => (
              <GenreChip key={genre} id={genre} />
            ))}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-cream-line bg-white/75 px-3 py-2">
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft/84">Přečteno od</p>
            <p className="text-[12.5px] font-medium text-ink">{from ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-cream-line bg-white/75 px-3 py-2">
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft/84">Přečteno do</p>
            <p className="text-[12.5px] font-medium text-ink">{to ?? "—"}</p>
          </div>
        </div>

        {days ? (
          <p className="flex items-center gap-1.5 rounded-xl border border-[#bcd3ab] bg-[#eef5e8] px-3 py-2 text-[12px] text-[#3f5f33]">
            <IconCheck size={14} /> Přečteno za {days} {days === 1 ? "den" : days < 5 ? "dny" : "dní"}
            {avgPagesPerDay ? ` · průměrně ${formatNumber(avgPagesPerDay)} stran denně` : ""}
          </p>
        ) : null}

        {series ? (
          <div className="rounded-xl border border-[#e2c48f] bg-[#f9eeda] px-3 py-2 text-[12.5px] text-[#6a3a12]">
            <span className="text-[10.5px] uppercase tracking-[0.14em] text-[#9a7330]">Série</span>
            <p className="font-display text-[16px] font-semibold">{series.name}</p>
            {book.seriesOrder ? (
              <p className="text-[12.5px] text-[#8a5f2c]">{book.seriesOrder}. díl</p>
            ) : null}
          </div>
        ) : null}

        {book.notes?.trim() ? (
          <div>
            <p className="field-label">Recenze / poznámky</p>
            <p className="whitespace-pre-line rounded-xl border border-cream-line bg-white/75 px-3 py-2.5 text-[13px] leading-relaxed text-ink">
              {book.notes}
            </p>
          </div>
        ) : null}

        <div>
          <span className="field-label">Na polici</span>
          <Segmented
            ariaLabel="Zobrazení knihy na polici"
            options={[
              { value: "spine", label: "Hřbetem" },
              { value: "cover", label: "Obálkou" },
            ]}
            value={book.displayMode}
            onChange={(value) => void onToggleDisplay(value)}
            tone="cream"
            size="sm"
          />
        </div>

        <p className="text-center text-[11.5px] text-ink-soft/84">
          Přidáno {new Date(book.createdAt).toLocaleDateString("cs-CZ")} ❤
        </p>
      </div>
    </Sheet>
  );
}
