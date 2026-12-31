"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import type { Book, BookInput, Series, SeriesInput } from "@/lib/types";
import { EMPTY_SERIES } from "@/lib/types";
import { BookFormSheet, SeriesFormSheet } from "./BookForm";
import { BookDetailSheet } from "./BookDetail";
import { LibraryView, YearsView } from "./LibraryView";
import { SeriesView } from "./SeriesView";
import { ChartsView } from "./ChartsView";
import ForestBackdrop from "./ForestBackdrop";
import {
  IconCalendar,
  IconChart,
  IconDownload,
  IconInfo,
  IconLibrary,
  IconPlus,
  IconSeries,
  OrnamentDivider,
  Sheet,
  Toast,
} from "./ui";

type Tab = "library" | "series" | "years" | "charts";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const TABS: { id: Tab; label: string; icon: typeof IconLibrary }[] = [
  { id: "library", label: "Knihovna", icon: IconLibrary },
  { id: "series", label: "Série", icon: IconSeries },
  { id: "years", label: "Roky", icon: IconCalendar },
  { id: "charts", label: "Graf", icon: IconChart },
];

function toInput(book: Book): BookInput {
  const { id: _id, createdAt: _createdAt, ...rest } = book;
  return rest;
}

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Něco se nepovedlo. Zkus to prosím znovu.");
  return data;
}

export default function AppShell({
  initialBooks,
  initialSeries,
}: {
  initialBooks: Book[];
  initialSeries: Series[];
}) {
  const [tab, setTab] = useState<Tab>("library");
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [seriesList, setSeriesList] = useState<Series[]>(initialSeries);
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const latest = initialBooks.reduce((max, book) => Math.max(max, book.year), 2024);
    return Math.min(2027, Math.max(2024, latest));
  });
  const [detailId, setDetailId] = useState<number | null>(null);
  const [form, setForm] = useState<{ book: Book | null; year?: number; seriesId?: number } | null>(null);
  const [seriesForm, setSeriesForm] = useState<{ series: Series | null } | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string; tone: "ok" | "err" } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  const showToast = useCallback((message: string, tone: "ok" | "err" = "ok") => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    };
    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register);
    return () => window.removeEventListener("load", register);
  }, []);

  const detailBook = useMemo(
    () => books.find((book) => book.id === detailId) ?? null,
    [books, detailId],
  );
  const detailSeries = useMemo(
    () => seriesList.find((series) => series.id === detailBook?.seriesId) ?? null,
    [seriesList, detailBook],
  );

  const nextSeriesOrder = useCallback(
    (seriesId: number) => {
      const items = books.filter((book) => book.seriesId === seriesId);
      return items.reduce((max, book) => Math.max(max, book.seriesOrder ?? 0), 0) + 1;
    },
    [books],
  );

  const saveBook = useCallback(
    async (input: BookInput, id?: number) => {
      const response = await fetch(id ? `/api/books/${id}` : "/api/books", {
        method: id ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await readJson<{ book: Book }>(response);
      setBooks((previous) =>
        id
          ? previous.map((book) => (book.id === id ? data.book : book))
          : [data.book, ...previous],
      );
      setForm(null);
      setDetailId(data.book.id);
      showToast(id ? "Změny jsou uložené 🤍" : "Knížka je na své poličce 🤍");
    },
    [showToast],
  );

  const deleteBook = useCallback(async () => {
    if (!detailBook) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/books/${detailBook.id}`, { method: "DELETE" });
      await readJson<{ ok: boolean }>(response);
      setBooks((previous) => previous.filter((book) => book.id !== detailBook.id));
      setDetailId(null);
      showToast("Knížka je odebraná z knihovny.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Odebrání se nepovedlo.", "err");
    } finally {
      setDeleting(false);
    }
  }, [detailBook, showToast]);

  const toggleDisplay = useCallback(
    async (mode: Book["displayMode"]) => {
      if (!detailBook) return;
      try {
        const response = await fetch(`/api/books/${detailBook.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...toInput(detailBook), displayMode: mode }),
        });
        const data = await readJson<{ book: Book }>(response);
        setBooks((previous) =>
          previous.map((book) => (book.id === data.book.id ? data.book : book)),
        );
        showToast(mode === "cover" ? "Knížka se otáčí obálkou 🖼️" : "Knížka se otáčí hřbetem 📚");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Nepovedlo se otočit knížku.", "err");
      }
    },
    [detailBook, showToast],
  );

  const pickCover = useCallback(
    async (url: string) => {
      if (!detailBook) return;
      try {
        const response = await fetch(`/api/books/${detailBook.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...toInput(detailBook), coverImage: url, displayMode: "cover" }),
        });
        const data = await readJson<{ book: Book }>(response);
        setBooks((previous) =>
          previous.map((book) => (book.id === data.book.id ? data.book : book)),
        );
        showToast("Obálka je v knize 🤍");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Obálku se nepodařilo uložit.", "err");
      }
    },
    [detailBook, showToast],
  );

  const createSeriesQuick = useCallback(
    async (name: string): Promise<Series | null> => {
      const response = await fetch("/api/series", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...EMPTY_SERIES, name }),
      });
      const data = await readJson<{ series: Series }>(response);
      setSeriesList((previous) => [...previous, data.series].sort((a, b) => a.name.localeCompare(b.name, "cs")));
      return data.series;
    },
    [],
  );

  const saveSeries = useCallback(
    async (input: SeriesInput, id?: number) => {
      const response = await fetch(id ? `/api/series/${id}` : "/api/series", {
        method: id ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await readJson<{ series: Series }>(response);
      setSeriesList((previous) =>
        id
          ? previous
              .map((series) => (series.id === id ? data.series : series))
              .sort((a, b) => a.name.localeCompare(b.name, "cs"))
          : [...previous, data.series].sort((a, b) => a.name.localeCompare(b.name, "cs")),
      );
      setSeriesForm(null);
      showToast(id ? "Série je upravená 🌸" : "Nová série je na světě 🌸");
    },
    [showToast],
  );

  const deleteSeries = useCallback(
    async (series: Series) => {
      try {
        const response = await fetch(`/api/series/${series.id}`, { method: "DELETE" });
        await readJson<{ ok: boolean }>(response);
        setSeriesList((previous) => previous.filter((item) => item.id !== series.id));
        setBooks((previous) =>
          previous.map((book) =>
            book.seriesId === series.id ? { ...book, seriesId: null, seriesOrder: null } : book,
          ),
        );
        showToast("Série je odebraná, knížky zůstaly.");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Sérii se nepodařilo odebrat.", "err");
      }
    },
    [showToast],
  );

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") showToast("Aplikace je na ploše. 🤍");
    setInstallEvent(null);
  };

  const openAdd = (year?: number, seriesId?: number) => {
    setForm({ book: null, year, seriesId });
  };

  return (
    <div className="app-bg">
      <ForestBackdrop />
      <div className="app-shell pb-[142px]">
        <header className="relative px-4 pb-2 pt-5 text-center">
          <div className="flex items-start justify-between">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="O aplikaci a stažení do telefonu"
              className="icon-btn mt-1 border border-gold/30 bg-black/15 text-gold-soft/96"
            >
              <IconDownload size={17} />
            </button>
            <div className="min-w-0 flex-1 px-1">
              <p className="eyebrow text-[10px]">s láskou pro Barunku</p>
              <h1 className="font-display title-gold mt-0.5 text-[25px] leading-[1.1] font-semibold tracking-[0.01em]">
                Barunky
                <br />
                Knižní Archív
              </h1>
              <OrnamentDivider className="mt-1.5 px-8" />
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Informace o aplikaci"
              className="icon-btn mt-1 border border-gold/30 bg-black/15 text-gold-soft/96"
            >
              <IconInfo size={17} />
            </button>
          </div>
        </header>

        <main className="px-3 pt-2">
          {tab === "library" ? (
            <LibraryView
              books={books}
              seriesList={seriesList}
              onOpen={(book) => setDetailId(book.id)}
              onAdd={() => openAdd()}
            />
          ) : null}

          {tab === "series" ? (
            <SeriesView
              books={books}
              seriesList={seriesList}
              onOpen={(book) => setDetailId(book.id)}
              onAddSeries={() => setSeriesForm({ series: null })}
              onEditSeries={(series) => setSeriesForm({ series })}
              onDeleteSeries={deleteSeries}
              onAddBook={(seriesId) => openAdd(undefined, seriesId)}
            />
          ) : null}

          {tab === "years" ? (
            <YearsView
              books={books}
              selectedYear={selectedYear}
              onYearChange={setSelectedYear}
              onOpen={(book) => setDetailId(book.id)}
              onAdd={(year) => openAdd(year)}
            />
          ) : null}

          {tab === "charts" ? <ChartsView books={books} seriesList={seriesList} /> : null}
        </main>
      </div>

      <button
        type="button"
        onClick={() => openAdd(tab === "years" ? selectedYear : undefined)}
        aria-label="Přidat knihu"
        className="fixed bottom-[98px] right-[max(16px,calc((100vw-540px)/2+16px))] z-[65] flex h-14 w-14 items-center justify-center rounded-full border border-[#ffeecb]/60 bg-gradient-to-b from-[#e6c47b] to-[#b88b32] text-[#16351f] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.75)] transition active:scale-95 active:brightness-125"
      >
        <IconPlus size={26} strokeWidth={2} />
      </button>

      <nav className="bottom-nav" aria-label="Hlavní navigace">
        <div className="relative z-10 flex items-stretch gap-0.5">
          {TABS.map((item, index) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <Fragment key={item.id}>
                {index > 0 ? <span className="nav-sep" aria-hidden="true" /> : null}
                <button
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`nav-item ${active ? "active" : ""}`}
                >
                  <span className="relative flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[13px] top-1/2 h-[18px] w-[9px] -translate-y-1/2 opacity-70"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle, rgba(232,208,154,0.9) 1px, transparent 1.4px)",
                        backgroundSize: "5px 5px",
                      }}
                    />
                    <Icon size={21} strokeWidth={active ? 1.9 : 1.6} />
                  </span>
                  {item.label}
                </button>
              </Fragment>
            );
          })}
        </div>
      </nav>

      <BookFormSheet
        key={
          form === null
            ? "book-closed"
            : `book-${form.book?.id ?? "new"}-${form.year ?? ""}-${form.seriesId ?? ""}`
        }
        open={form !== null}
        book={form?.book ?? null}
        initialYear={form?.year}
        initialSeriesId={form?.seriesId}
        seriesList={seriesList}
        nextSeriesOrder={nextSeriesOrder}
        onClose={() => setForm(null)}
        onSave={saveBook}
        onCreateSeries={createSeriesQuick}
      />

      <SeriesFormSheet
        key={seriesForm === null ? "series-closed" : `series-${seriesForm.series?.id ?? "new"}`}
        open={seriesForm !== null}
        series={seriesForm?.series ?? null}
        onClose={() => setSeriesForm(null)}
        onSave={saveSeries}
      />

      <BookDetailSheet
        book={detailBook}
        series={detailSeries}
        open={detailBook !== null}
        onClose={() => setDetailId(null)}
        onEdit={() => {
          if (detailBook) setForm({ book: detailBook });
          setDetailId(null);
        }}
        onDelete={deleteBook}
        onToggleDisplay={toggleDisplay}
        onPickCover={pickCover}
        deleting={deleting}
      />

      <Sheet
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="Barunky Knižní Archív"
        palette={{ dominant: "#245139", dark: "#0b1f15", light: "#c9a86a" }}
        labelledBy="info-title"
        footer={
          <div className="space-y-2">
            {installEvent ? (
              <button
                type="button"
                onClick={() => void install()}
                className="btn btn-gold w-full py-2.5 text-[13px]"
              >
                <IconDownload size={16} /> Nainstalovat do telefonu (Android)
              </button>
            ) : null}
            <a href="/api/export" download className="btn btn-wine w-full py-2.5 text-[13px]">
              <IconDownload size={16} /> Stáhnout zálohu knihovny
            </a>
            <a
              href="/update-detail-cover.zip"
              download
              className="btn btn-ghost w-full py-2.5 text-[13px]"
            >
              <IconDownload size={16} /> Stáhnout update detailu (ZIP)
            </a>
            <a
              href="/barunky-knizni-archiv.zip"
              download
              className="btn btn-ghost w-full py-2.5 text-[13px]"
            >
              <IconDownload size={16} /> Stáhnout celý projekt (ZIP)
            </a>
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="btn btn-quiet w-full py-2.5 text-[13px]"
            >
              Zavřít
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#e2c48f] bg-[#f9eeda] px-3.5 py-3">
            <p className="font-display flex items-center gap-1.5 text-[16px] font-semibold text-[#6a3a12]">
              <span aria-hidden="true">🤖</span> Jak si aplikaci dát na plochu
            </p>
            <ol className="mt-1.5 space-y-1.5 text-[12.5px] leading-snug text-[#6a4a2a]">
              <li>
                Otevři aplikaci v <strong>Chrome</strong>.
              </li>
              <li>
                Klepni na <strong>tři tečky</strong> vpravo nahoře.
              </li>
              <li>
                Vyber <strong>Nainstalovat aplikaci</strong> (nebo <strong>Přidat na plochu</strong>).
              </li>
            </ol>
          </div>
        </div>
      </Sheet>

      {toast ? <Toast key={toast.id} message={toast.message} tone={toast.tone} /> : null}
    </div>
  );
}
