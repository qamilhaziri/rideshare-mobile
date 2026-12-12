import Link from "next/link";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

// Lexo bazën përsëri në çdo kërkesë për këtë faqe.
export const dynamic = "force-dynamic";

export default async function Home() {
  let udhetimet: Udhetim[];
  try {
    udhetimet = await lexoUdhetimet();
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link className="action" href="/">Provo përsëri</Link>
      </main>
    );
  }

  let favoritet = new Set<string>();
  try {
    const profili = await profiliIm();
    if (profili) {
      const sql = getSql();
      const rows = await sql`SELECT udhetim_id FROM udhetimet_favorite WHERE github_id = ${profili.id}`;
      favoritet = new Set(rows.map((row) => String(row.udhetim_id)));
    }
  } catch { /* Lista publike mbetet e përdorshme edhe nëse favorite table s'është konfiguruar ende. */ }

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim} favoritFillimisht={favoritet.has(udhetim.id)} />
          ))}
        </div>
      )}
    </main>
  );
}
