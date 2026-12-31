"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Book, BookInput, Series } from "@/lib/types";
import { EMPTY_BOOK, EMPTY_SERIES, GENRES, LABEL_PALETTE, SPINE_PALETTE } from "@/lib/types";
import { paletteFromColor, paletteFromImage, fileToCover, type Palette } from "@/lib/color";
import { clampInt, cn } from "@/lib/utils";
import {
  GenreToggle,
  IconCamera,
  IconDownload,
  IconTrash,
  Segmented,
  Sheet,
  Toggle,
  EmojiPicker,
} from "./ui";
import { Book3D, fontStack } from "./BookVisual";
import type { CoverCandidate } from "@/app/api/covers/route";

const YEAR_CHOICES = Array.from({ length: 12 }, (_, index) => 2020 + index);

function toInput(book: Book): BookInput {
  const { id: _id, createdAt: _createdAt, ...rest } = book;
  return { ...rest, notes: rest.notes ?? "" };
}

export function BookFormSheet({
  open,
  book,
  initialYear,
  initialSeriesId,
  seriesList,
  nextSeriesOrder,
  onClose,
  onSave,
  onCreateSeries,
}: {
  open: boolean;
  book: Book | null;
  initialYear?: number;
  initialSeriesId?: number;
  seriesList: Series[];
  nextSeriesOrder: (seriesId: number) => number;
  onClose: () => void;
  onSave: (input: BookInput, id?: number) => Promise<void>;
  onCreateSeries: (name: string) => Promise<Series | null>;
}) {
  // Formulář se mountuje vždy pro konkrétní knihu (rodič mění `key`), takže
  // stačí stav naplnit při vzniku komponenty – žádné resetování v efektu.
  const [form, setForm] = useState<BookInput>(() =>
    book
      ? toInput(book)
      : {
          ...EMPTY_BOOK,
          year: initialYear ?? new Date().getFullYear(),
          seriesId: initialSeriesId ?? null,
          seriesOrder: initialSeriesId ? nextSeriesOrder(initialSeriesId) : null,
        },
  );
  const [palette, setPalette] = useState<Palette>(paletteFromColor("#c49a3f"));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [seriesChoice, setSeriesChoice] = useState<string>(() =>
    book?.seriesId
      ? String(book.seriesId)
      : initialSeriesId
        ? String(initialSeriesId)
        : "none",
  );
  const [newSeriesName, setNewSeriesName] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [coverSearch, setCoverSearch] = useState<"idle" | "loading" | "done">("idle");
  const [candidates, setCandidates] = useState<CoverCandidate[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const run = async () => {
      if (form.coverImage) {
        const result = await paletteFromImage(form.coverImage);
        if (active) setPalette(result ?? paletteFromColor(form.spineColor));
      } else {
        setPalette(paletteFromColor(form.spineColor));
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [open, form.coverImage, form.spineColor]);

  const previewBook = useMemo<Book>(
    () => ({ ...form, id: 1, createdAt: new Date().toISOString() }),
    [form],
  );

  const update = <K extends keyof BookInput>(key: K, value: BookInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setCoverBusy(true);
    setError(null);
    try {
      const data = await fileToCover(file);
      setForm((prev) => ({ ...prev, coverImage: data, displayMode: "cover" }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Fotku se nepodařilo nahrát.");
    } finally {
      setCoverBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const findCoverOnline = async () => {
    if (coverSearch === "loading") return;
    const title = form.title.trim();
    if (!title) {
      setError("Napiš prosím nejdřív název knihy.");
      return;
    }
    setCoverSearch("loading");
    setError(null);
    try {
      const response = await fetch(
        `/api/covers?title=${encodeURIComponent(title)}&author=${encodeURIComponent(form.author.trim())}`,
      );
      const data = (await response.json()) as { covers?: CoverCandidate[] };
      const found = data.covers ?? [];
      setCandidates(found);
      if (found.length === 0) setError("Obálku se nepodařilo najít. Nahraj prosím fotku.");
    } catch {
      setCandidates([]);
      setError("Obálky se nepodařilo načíst. Zkus to prosím znovu.");
    } finally {
      setCoverSearch("done");
    }
  };

  const pickCandidate = (candidate: CoverCandidate) => {
    setForm((prev) => ({ ...prev, coverImage: candidate.url, displayMode: "cover" }));
    setCandidates([]);
  };

  const submit = async () => {
    if (saving) return;
    if (!form.title.trim()) {
      setError("Nezapomeň napsat název knížky. 🤍");
      return;
    }
    if (seriesChoice === "new" && !newSeriesName.trim()) {
      setError("Napiš prosím název nové série, nebo zvol „Bez série“.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let seriesId = form.seriesId;
      let seriesOrder = form.seriesOrder;
      if (seriesChoice === "new" && newSeriesName.trim()) {
        const created = await onCreateSeries(newSeriesName.trim());
        if (created) {
          seriesId = created.id;
          seriesOrder = 1;
        }
      } else if (seriesChoice === "none") {
        seriesId = null;
        seriesOrder = null;
      } else if (seriesChoice !== "new") {
        seriesId = Number(seriesChoice);
      }
      await onSave(
        {
          ...form,
          title: form.title.trim(),
          author: form.author.trim(),
          seriesId,
          seriesOrder: seriesId ? seriesOrder ?? nextSeriesOrder(seriesId) : null,
        },
        book?.id,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Uložení se nepovedlo. Zkus to znovu.");
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={book ? "Upravit knihu" : "Nová kniha"}
      eyebrow={book ? "Ladíme detaily" : "Přidat do knihovny"}
      palette={palette}
      labelledBy="book-form-title"
      footer={
        <div className="space-y-2">
          {error ? (
            <p className="rounded-xl border border-[#e0b4a6] bg-[#fbe9e3] px-3 py-2 text-[12px] text-[#8c2f1e]">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className="btn btn-gold w-full py-3 text-[14.5px] disabled:opacity-70"
          >
            {saving ? "Ukládám…" : book ? "Uložit změny" : "Uložit knihu"}
          </button>
          <button type="button" onClick={onClose} className="btn btn-quiet w-full py-2.5 text-[13px]">
            Zrušit
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* cover */}
        <div className="rounded-2xl border border-cream-line bg-white/70 p-3">
          <div className="flex gap-3">
            <div className="flex w-[104px] shrink-0 justify-center">
              <div className="shelf-scene">
                <Book3D
                  book={previewBook}
                  size="preview"
                  onOpen={() => fileRef.current?.click()}
                  ariaLabel="Nahrát obálku knihy"
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display mb-2 text-[16px] font-semibold text-[#1e3d2b]">Obálka knihy</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={coverBusy}
                  className="btn btn-wine px-3 py-1.5 text-[12.5px]"
                >
                  <IconCamera size={14} />
                  {coverBusy ? "Nahrávám…" : form.coverImage ? "Změnit obálku" : "Nahrát obálku"}
                </button>
                {form.coverImage ? (
                  <button
                    type="button"
                    onClick={() => update("coverImage", null)}
                    className="btn btn-quiet px-2.5 py-1.5 text-[12.5px]"
                  >
                    <IconTrash size={13} />
                    Odebrat
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void findCoverOnline()}
                  disabled={coverSearch === "loading"}
                  className="btn btn-quiet px-2.5 py-1.5 text-[12.5px] disabled:opacity-60"
                >
                  <IconDownload size={13} />
                  {coverSearch === "loading" ? "Hledám…" : "Najít obálku"}
                </button>
              </div>
              {candidates.length > 0 ? (
                <div className="mt-2">
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {candidates.map((candidate) => (
                      <button
                        key={candidate.coverId}
                        type="button"
                        onClick={() => pickCandidate(candidate)}
                        aria-label={`Použít obálku: ${candidate.title}`}
                        className="shrink-0 overflow-hidden rounded-[4px] border-2 border-transparent shadow-[0_2px_6px_rgba(60,20,5,0.35)] transition active:scale-95 active:border-[#c49a3f]"
                        style={{ width: 44, height: 64 }}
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
                </div>
              ) : null}
              {form.coverImage ? (
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-[11px] text-ink-soft/94">Barvy z fotky:</span>
                  {[palette.dominant, palette.light, palette.dark].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => update("spineColor", color)}
                      aria-label={`Použít barvu ${color} na hřbet`}
                      className="h-6 w-6 rounded-full border border-[rgba(90,50,20,0.25)] shadow-inner"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              ) : null}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => void handleFile(event.target.files?.[0])}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="book-title">
            Název knihy <span className="text-[#b3261e]">*</span>
          </label>
          <input
            id="book-title"
            className="input"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Název knihy"
            maxLength={180}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="book-author">
            Autor
          </label>
          <input
            id="book-author"
            className="input"
            value={form.author}
            onChange={(event) => update("author", event.target.value)}
            placeholder="Jméno a příjmení autora"
            maxLength={140}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="field-label" htmlFor="book-pages">
              Počet stran
            </label>
            <input
              id="book-pages"
              className="input"
              inputMode="numeric"
              value={form.pages || ""}
              onChange={(event) => update("pages", clampInt(event.target.value, 0, 100000, 0))}
              placeholder="Např. 250"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="book-year">
              Rok přečtení
            </label>
            <select
              id="book-year"
              className="input"
              value={form.year}
              onChange={(event) => update("year", Number(event.target.value))}
            >
              {(YEAR_CHOICES.includes(form.year)
                ? YEAR_CHOICES
                : [...YEAR_CHOICES, form.year].sort((a, b) => a - b)
              ).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl border border-[#bcd3ab] bg-[#eef5e8] p-3">
          <p className="font-display mb-2 flex items-center gap-1.5 text-[16px] font-semibold text-[#3f5f33]">
            <span aria-hidden="true">📖</span> Přečteno
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="field-label" htmlFor="book-from">
                Od
              </label>
              <input
                id="book-from"
                type="date"
                className="input py-2 text-[13px]"
                value={form.dateFrom ?? ""}
                onChange={(event) => {
                  const value = event.target.value || null;
                  setForm((prev) => ({
                    ...prev,
                    dateFrom: value,
                    year: value ? Number(value.slice(0, 4)) : prev.year,
                  }));
                }}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="book-to">
                Do
              </label>
              <input
                id="book-to"
                type="date"
                className="input py-2 text-[13px]"
                value={form.dateTo ?? ""}
                onChange={(event) => update("dateTo", event.target.value || null)}
              />
            </div>
          </div>

        </div>

        <Toggle
          checked={form.isEbook}
          onChange={(value) => update("isEbook", value)}
          label="📱 Je to e-kniha"
          description="Knížka přečtená na telefonu nebo čtečce."
        />

        <div className="ghost-sep" />

        <EmojiPicker
          label="Hodnocení"
          value={form.rating}
          emoji="⭐"
          activeEmoji="🌟"
          onChange={(value) => update("rating", value)}
        />
        <EmojiPicker
          label="Plamínky"
          value={form.flames}
          emoji="🔥"
          onChange={(value) => update("flames", value)}
        />
        <EmojiPicker
          label="Slzičky"
          value={form.tears}
          emoji="💧"
          onChange={(value) => update("tears", value)}
        />

        <div>
          <span className="field-label mb-1.5">Žánry</span>
          <div className="flex flex-wrap gap-1.5">
            {GENRES.map((genre) => (
              <GenreToggle
                key={genre.id}
                id={genre.id}
                active={form.genres.includes(genre.id)}
                onToggle={() =>
                  update(
                    "genres",
                    form.genres.includes(genre.id)
                      ? form.genres.filter((item) => item !== genre.id)
                      : [...form.genres, genre.id],
                  )
                }
              />
            ))}
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="book-notes">
            Recenze / poznámky
          </label>
          <textarea
            id="book-notes"
            className="input min-h-[88px] resize-y"
            value={form.notes ?? ""}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Co ti knížka dala? Oblíbená věta, postava, pocit…"
            maxLength={4000}
          />
        </div>

        {/* spine customization */}
        <div className="rounded-2xl border border-[#e2c48f] bg-[#f9eeda] p-3">
          <p className="font-display mb-2 flex items-center gap-1.5 text-[16px] font-semibold text-[#6a3a12]">
            <span aria-hidden="true">🎀</span> Customizace hřbetu
          </p>

          <div className="rounded-xl border border-cream-line bg-white/80 p-2.5">
            <p className="field-label">Barva hřbetu</p>
            <div className="grid grid-cols-6 gap-1.5">
              {SPINE_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => update("spineColor", color)}
                  aria-label={`Barva hřbetu ${color}`}
                  className={cn("swatch", form.spineColor === color && "swatch-active")}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="color"
                value={form.spineColor}
                onChange={(event) => update("spineColor", event.target.value)}
                className="h-8 w-10 cursor-pointer rounded-md border border-cream-line bg-white p-0.5"
                aria-label="Vlastní barva hřbetu"
              />
              <span className="text-[12px] text-ink-soft">Vlastní odstín</span>
              <span className="ml-auto font-mono text-[11.5px] text-ink-soft/94">{form.spineColor}</span>
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-cream-line bg-white/80 p-2.5">
            <label className="field-label" htmlFor="spine-text">
              Text na hřbetu
            </label>
            <input
              id="spine-text"
              className="input py-2 text-[13px]"
              value={form.spineText}
              onChange={(event) => update("spineText", event.target.value)}
              placeholder={form.title || "Text na hřbetu"}
              maxLength={120}
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <span className="field-label mb-1 text-[12px]">Barva textu</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={form.spineTextColor}
                    onChange={(event) => update("spineTextColor", event.target.value)}
                    className="h-8 w-9 cursor-pointer rounded-md border border-cream-line bg-white p-0.5"
                    aria-label="Barva textu na hřbetu"
                  />
                  {["#3d2118", "#fdf6e6", "#2f5d3f", "#2f4a3a"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => update("spineTextColor", color)}
                      aria-label={`Barva textu ${color}`}
                      className={cn("h-6 w-6 rounded-full border", form.spineTextColor === color ? "ring-2 ring-[#a97f2e] ring-offset-1" : "")}
                      style={{ backgroundColor: color, borderColor: "rgba(90,50,20,0.25)" }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="field-label mb-1 text-[12px]">Styl písma</span>
                <select
                  className="input py-1.5 text-[12px]"
                  value={form.spineFont}
                  onChange={(event) => update("spineFont", event.target.value as BookInput["spineFont"])}
                  aria-label="Styl písma na hřbetu"
                >
                  <option value="serif">Klasické</option>
                  <option value="sans">Moderní</option>
                  <option value="script">Rukopis</option>
                </select>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => update("spineWeight", form.spineWeight === "400" ? "700" : "400")}
                className={cn("btn px-2.5 py-1 text-[12px]", form.spineWeight === "700" ? "btn-wine" : "btn-quiet")}
              >
                <strong>Hrubé</strong>
              </button>
              <button
                type="button"
                onClick={() => update("spineItalic", !form.spineItalic)}
                className={cn("btn px-2.5 py-1 text-[12px] italic", form.spineItalic ? "btn-wine" : "btn-quiet")}
              >
                Nahnuté
              </button>
            </div>

            <div className="mt-2">
              <label className="field-label mb-0.5 flex justify-between text-[12px]">
                <span>Velikost textu</span>
                <span>{form.spineTextSize} px</span>
              </label>
              <input
                type="range"
                min={8}
                max={20}
                step={1}
                value={form.spineTextSize}
                onChange={(event) => update("spineTextSize", Number(event.target.value))}
                aria-label="Velikost textu na hřbetu"
              />
            </div>
            <div>
              <label className="field-label mb-0.5 flex justify-between text-[12px]">
                <span>Tloušťka hřbetu</span>
                <span>{form.spineThickness || "auto"}</span>
              </label>
              <input
                type="range"
                min={14}
                max={52}
                step={1}
                value={form.spineThickness || 30}
                onChange={(event) => update("spineThickness", Number(event.target.value))}
                aria-label="Tloušťka hřbetu"
              />
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-cream-line bg-white/80 px-2.5 py-2">
            <p className="field-label mb-1 text-center text-[12px]">Náhled hřbetu</p>
            <div className="shelf-scene flex justify-center pb-1">
              <Book3D
                book={{ ...previewBook, displayMode: "spine" }}
                size="preview"
                onOpen={() => update("spineColor", SPINE_PALETTE[Math.floor(Math.random() * SPINE_PALETTE.length)])}
                ariaLabel="Náhled hřbetu – kliknutím změníš barvu"
              />
            </div>
          </div>
        </div>

        <div>
          <span className="field-label">Jak se má knížka ukázat v knihovně?</span>
          <Segmented
            ariaLabel="Zobrazení knihy"
            options={[
              { value: "spine", label: "Hřbetem" },
              { value: "cover", label: "Obálkou" },
            ]}
            value={form.displayMode}
            onChange={(value) => update("displayMode", value)}
            tone="cream"
          />

        </div>

        <div className="rounded-2xl border border-cream-line bg-white/70 p-3">
          <label className="field-label" htmlFor="book-series">
            Série
          </label>
          <select
            id="book-series"
            className="input py-2 text-[13px]"
            value={seriesChoice}
            onChange={(event) => {
              const value = event.target.value;
              setSeriesChoice(value);
              if (value === "none") {
                setForm((prev) => ({ ...prev, seriesId: null, seriesOrder: null }));
              } else if (value !== "new") {
                const seriesId = Number(value);
                setForm((prev) => ({
                  ...prev,
                  seriesId,
                  seriesOrder: nextSeriesOrder(seriesId),
                }));
              } else {
                setForm((prev) => ({ ...prev, seriesId: null }));
              }
            }}
          >
            <option value="none">Bez série – samostatná kniha</option>
            {seriesList.map((series) => (
              <option key={series.id} value={String(series.id)}>
                {series.name}
              </option>
            ))}
            <option value="new">+ Nová série…</option>
          </select>

          {seriesChoice === "new" ? (
            <input
              className="input mt-2 py-2 text-[13px]"
              value={newSeriesName}
              onChange={(event) => setNewSeriesName(event.target.value)}
              placeholder="Název nové série"
              maxLength={100}
            />
          ) : null}

          {seriesChoice !== "none" ? (
            <div className="mt-2">
              <label className="field-label" htmlFor="book-order">
                Pořadí v sérii
              </label>
              <input
                id="book-order"
                className="input py-2 text-[13px]"
                inputMode="numeric"
                value={form.seriesOrder ?? ""}
                onChange={(event) =>
                  update("seriesOrder", event.target.value ? clampInt(event.target.value, 0, 999, 1) : null)
                }
                placeholder="1"
              />
            </div>
          ) : null}
        </div>

      </div>
    </Sheet>
  );
}

export function SeriesFormSheet({
  open,
  series,
  onClose,
  onSave,
}: {
  open: boolean;
  series: Series | null;
  onClose: () => void;
  onSave: (input: Omit<Series, "id" | "createdAt">, id?: number) => Promise<void>;
}) {
  const [form, setForm] = useState<Omit<Series, "id" | "createdAt">>(() => {
    if (!series) return { ...EMPTY_SERIES };
    const { id: _id, createdAt: _createdAt, ...rest } = series;
    return { ...rest, note: rest.note ?? "" };
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name.trim()) {
      setError("Série potřebuje jméno. 🤍");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({ ...form, name: form.name.trim() }, series?.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Uložení se nepovedlo.");
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={series ? "Upravit sérii" : "Nová série"}
      eyebrow="Vlastní polička"
      palette={paletteFromColor(form.shelfColor)}
      labelledBy="series-form-title"
      footer={
        <div className="space-y-2">
          {error ? (
            <p className="rounded-xl border border-[#e0b4a6] bg-[#fbe9e3] px-3 py-2 text-[12px] text-[#8c2f1e]">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className="btn btn-gold w-full py-3 text-[14px] disabled:opacity-70"
          >
            {saving ? "Ukládám…" : "Uložit sérii"}
          </button>
          <button type="button" onClick={onClose} className="btn btn-quiet w-full py-2.5 text-[13px]">
            Zrušit
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div>
          <label className="field-label" htmlFor="series-name">
            Název na poličku <span className="text-[#b3261e]">*</span>
          </label>
          <input
            id="series-name"
            className="input"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="např. Zaklínač"
            maxLength={100}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="series-note">
            Poznámka
          </label>
          <input
            id="series-note"
            className="input"
            value={form.note ?? ""}
            onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
            placeholder="Co tuhle sérii spojuje?"
            maxLength={500}
          />
        </div>

        <div className="rounded-2xl border border-[#e2c48f] bg-[#f9eeda] p-3">
          <p className="font-display mb-2 flex items-center gap-1.5 text-[16px] font-semibold text-[#6a3a12]">
            <span aria-hidden="true">🎀</span> Vzhled poličky
          </p>

          <div className="rounded-xl border border-cream-line bg-white/80 p-2.5">
            <p className="field-label">Barva poličky</p>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.shelfColor}
                onChange={(event) => setForm((prev) => ({ ...prev, shelfColor: event.target.value }))}
                className="h-9 w-12 cursor-pointer rounded-md border border-cream-line bg-white p-0.5"
                aria-label="Barva poličky"
              />
              <div className="grid flex-1 grid-cols-8 gap-1">
                {["#8a5a2b", "#6a3b1c", "#7a4a24", "#9c5c72", "#4f6b53", "#5a5a7a", "#b99450", "#7a1f33"].map(
                  (color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, shelfColor: color }))}
                      aria-label={`Barva poličky ${color}`}
                      className={cn("swatch", form.shelfColor === color && "swatch-active")}
                      style={{ backgroundColor: color }}
                    />
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-cream-line bg-white/80 p-2.5">
            <p className="field-label">Barva a styl nápisu</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {LABEL_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, labelColor: color }))}
                  aria-label={`Barva štítku ${color}`}
                  className={cn("h-7 w-7 rounded-md border border-[rgba(90,50,20,0.25)]", form.labelColor === color && "ring-2 ring-[#a97f2e] ring-offset-1")}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={form.labelColor}
                onChange={(event) => setForm((prev) => ({ ...prev, labelColor: event.target.value }))}
                className="h-7 w-8 cursor-pointer rounded-md border border-cream-line bg-white p-0.5"
                aria-label="Vlastní barva štítku"
              />
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="text-[12px] text-ink-soft">Barva textu</span>
              <input
                type="color"
                value={form.labelTextColor}
                onChange={(event) => setForm((prev) => ({ ...prev, labelTextColor: event.target.value }))}
                className="h-7 w-8 cursor-pointer rounded-md border border-cream-line bg-white p-0.5"
                aria-label="Barva textu na štítku"
              />
              <select
                className="input ml-auto max-w-[140px] py-1.5 text-[12px]"
                value={form.labelFont}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, labelFont: event.target.value as Series["labelFont"] }))
                }
                aria-label="Druh písma"
              >
                <option value="serif">Klasické</option>
                <option value="sans">Moderní</option>
                <option value="script">Rukopis</option>
              </select>
            </div>

            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({ ...prev, labelWeight: prev.labelWeight === "700" ? "400" : "700" }))
                }
                className={cn(
                  "btn px-2.5 py-1 text-[12px]",
                  form.labelWeight === "700" ? "btn-wine" : "btn-quiet",
                )}
              >
                <strong>Hrubé písmo</strong>
              </button>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, labelItalic: !prev.labelItalic }))}
                className={cn("btn px-2.5 py-1 text-[12px] italic", form.labelItalic ? "btn-wine" : "btn-quiet")}
              >
                Nahnuté písmo
              </button>
            </div>

            <div className="mt-2">
              <label className="field-label mb-0.5 flex justify-between text-[12px]">
                <span>Velikost nápisu</span>
                <span>{form.labelSize} px</span>
              </label>
              <input
                type="range"
                min={11}
                max={26}
                value={form.labelSize}
                onChange={(event) => setForm((prev) => ({ ...prev, labelSize: Number(event.target.value) }))}
                aria-label="Velikost nápisu"
              />
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-cream-line bg-white/80 px-3 py-3 text-center">
            <p className="field-label mb-1.5 text-[12px]">Náhled štítku</p>
            <div className="flex justify-center">
              <span
                className="shelf-plaque"
                style={{
                  backgroundColor: form.labelColor,
                  color: form.labelTextColor,
                  fontFamily: fontStack(form.labelFont),
                  fontWeight: form.labelWeight === "400" ? 400 : 700,
                  fontStyle: form.labelItalic ? "italic" : "normal",
                  fontSize: `${form.labelSize}px`,
                }}
              >
                {form.name || "Název série"}
              </span>
            </div>
            <div className="mt-3">
              <div
                className="h-3 w-full rounded-[3px] shadow-[0_4px_10px_-4px_rgba(45,20,6,0.6)]"
                style={{
                  background: `linear-gradient(180deg, ${form.shelfColor}, ${form.shelfColor}bb 45%, #4a2a11)`,
                }}
              />
            </div>
          </div>
        </div>

      </div>
    </Sheet>
  );
}
