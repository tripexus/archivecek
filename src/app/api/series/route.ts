import { createSeries, listSeries, parseSeriesInput } from "@/lib/books-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ series: await listSeries() });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Série se nepodařilo načíst." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const parsed = parseSeriesInput(await request.json());
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    const created = await createSeries(parsed.value);
    return Response.json({ series: created }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Sérii se nepodařilo uložit." }, { status: 500 });
  }
}
