import { deleteSeries, parseSeriesInput, updateSeries } from "@/lib/books-server";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const seriesId = Number.parseInt(id, 10);
  if (!Number.isFinite(seriesId)) {
    return Response.json({ error: "Neplatná série." }, { status: 400 });
  }
  try {
    const parsed = parseSeriesInput(await request.json());
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    const updated = await updateSeries(seriesId, parsed.value);
    if (!updated) return Response.json({ error: "Série neexistuje." }, { status: 404 });
    return Response.json({ series: updated });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Změny se nepodařilo uložit." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const seriesId = Number.parseInt(id, 10);
  if (!Number.isFinite(seriesId)) {
    return Response.json({ error: "Neplatná série." }, { status: 400 });
  }
  try {
    const removed = await deleteSeries(seriesId);
    if (!removed) return Response.json({ error: "Série neexistuje." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Sérii se nepodařilo odebrat." }, { status: 500 });
  }
}
