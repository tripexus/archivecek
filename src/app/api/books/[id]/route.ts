import { deleteBook, parseBookInput, updateBook } from "@/lib/books-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const bookId = Number.parseInt(id, 10);
  if (!Number.isFinite(bookId)) {
    return Response.json({ error: "Neplatná kniha." }, { status: 400 });
  }
  try {
    const parsed = parseBookInput(await request.json());
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    const book = await updateBook(bookId, parsed.value);
    if (!book) return Response.json({ error: "Kniha neexistuje." }, { status: 404 });
    return Response.json({ book });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Změny se nepodařilo uložit." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const bookId = Number.parseInt(id, 10);
  if (!Number.isFinite(bookId)) {
    return Response.json({ error: "Neplatná kniha." }, { status: 400 });
  }
  try {
    const removed = await deleteBook(bookId);
    if (!removed) return Response.json({ error: "Kniha neexistuje." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Knihu se nepodařilo odebrat." }, { status: 500 });
  }
}
