import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { GjendjaUdhetimit } from "@/components/GjendjaUdhetimit";
import { Vendtakimi } from "@/components/Vendtakimi";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
  searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ njoftim?: string; kerkesa?: string }> }) {
  const [{ id }, { njoftim, kerkesa }] = await Promise.all([params, searchParams]);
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
      <Link href="/">← Kthehu te lista</Link>
      <h1>{udhetim.nisja} – {udhetim.destinacioni}</h1>
      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <p>Vende të lira: {udhetim.vende}</p>
      <Vendtakimi />
      <GjendjaUdhetimit udhetimId={id} vendeFillestare={udhetim.vende} njoftimId={njoftim} kerkesaFokusId={kerkesa} />
    </main>
  );
}
