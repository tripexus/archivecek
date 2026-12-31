export const dynamic = "force-dynamic";

export type CoverCandidate = {
  coverId: number;
  url: string;
  title: string;
  author: string;
};

type OpenLibraryDoc = {
  title?: string;
  author_name?: string[];
  cover_i?: number;
};

const FIELDS = "title,author_name,cover_i";
const API = "https://openlibrary.org/search.json";

async function fetchDocs(query: string): Promise<OpenLibraryDoc[]> {
  const response = await fetch(`${API}?${query}&limit=14&fields=${FIELDS}`, {
    headers: { "user-agent": "BarunkyKnizniArchiv/1.0" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Open Library ${response.status}`);
  const data = (await response.json()) as { docs?: OpenLibraryDoc[] };
  return data.docs ?? [];
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Pomocné hledání obálky podle názvu a autora (Open Library).
 * Používá se jen tenkrát, když kniha nemá vlastní nahranou fotku.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = (params.get("title") ?? "").trim().slice(0, 120);
  const author = (params.get("author") ?? "").trim().slice(0, 80);

  if (!title) return Response.json({ covers: [] as CoverCandidate[] });

  try {
    const encodedTitle = encodeURIComponent(title);
    const encodedAuthor = encodeURIComponent(author);

    // 1) nejpřesnější: hledat podle pole název + autor, 2) jen název, 3) volný text
    let docs: OpenLibraryDoc[] = [];
    if (author) docs = await fetchDocs(`title=${encodedTitle}&author=${encodedAuthor}`);
    if (docs.length === 0) docs = await fetchDocs(`title=${encodedTitle}`);
    if (docs.length === 0) {
      docs = await fetchDocs(`q=${encodeURIComponent([title, author].filter(Boolean).join(" "))}`);
    }

    const wantedTitle = normalize(title);
    const seen = new Set<number>();
    const scored: { cover: CoverCandidate; score: number; index: number }[] = [];

    docs.forEach((doc, index) => {
      const coverId = doc.cover_i;
      if (!coverId || seen.has(coverId)) return;
      seen.add(coverId);
      const docTitle = normalize(doc.title ?? "");
      let score = 0;
      if (docTitle === wantedTitle) score = 2;
      else if (docTitle.startsWith(wantedTitle)) score = 1;
      scored.push({
        cover: {
          coverId,
          url: `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`,
          title: doc.title ?? title,
          author: (doc.author_name ?? []).join(", "),
        },
        score,
        index,
      });
    });

    // Přesná shoda názvu první, jinak zůstává pořadí podle relevance Open Library.
    scored.sort((a, b) => b.score - a.score || a.index - b.index);
    const covers = scored.slice(0, 6).map((item) => item.cover);

    return Response.json(
      { covers },
      { headers: { "cache-control": "public, max-age=86400" } },
    );
  } catch (error) {
    console.error("Hledání obálky selhalo", error);
    return Response.json(
      { covers: [] as CoverCandidate[], error: "Obálky se nepodařilo najít." },
      { status: 502 },
    );
  }
}
