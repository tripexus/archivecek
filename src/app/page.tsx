import AppShell from "@/components/AppShell";
import { getLibraryData } from "@/lib/books-server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { books, series } = await getLibraryData();
  return <AppShell initialBooks={books} initialSeries={series} />;
}
