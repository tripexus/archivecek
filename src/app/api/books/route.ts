import { createBook, listBooks, parseBookInput } from "@/lib/books-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ books: await listBooks() });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Knihovnu se nepodařilo načíst." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const parsed = parseBookInput(await request.json());
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    const book = await createBook(parsed.value);
    return Response.json({ book }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Knihu se nepodařilo uložit." }, { status: 500 });
  }
}
