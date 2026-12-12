import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let udhetim;
  try {
    udhetim = await gjejUdhetimin(id);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }
  if (!udhetim) notFound();

  return (
    <main>
      <Link href={`/udhetimi/${id}`}>← Kthehu te detajet</Link>
      <h1>Kërkesë për vend</h1>
      <p>Gjendja e kërkesës për {udhetim.nisja} ruhet në aplikacion dhe përditësohet automatikisht.</p>
      <p>Vende të lira: {udhetim.vende}</p>
      <Link className="action" href={`/udhetimi/${id}#kerkesa`}>Hap kërkesën dhe gjendjen live</Link>
    </main>
  );
}
