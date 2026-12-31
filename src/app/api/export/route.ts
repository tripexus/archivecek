import { getLibraryData } from "@/lib/books-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getLibraryData();
  const payload = {
    app: "Barunky Knižní Archív",
    exportedAt: new Date().toISOString(),
    books: data.books,
    series: data.series,
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="barunky-knizni-archiv.json"`,
    },
  });
}
