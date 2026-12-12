import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ error: "Udhëtimi nuk është i vlefshëm." }, { status: 400 });
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të parë kërkesat." }, { status: 401 });
    const sql = getSql();
    const udhetimet = await sql`SELECT id, shofer_id, vende FROM udhetimet WHERE id = ${id}`;
    const udhetim = udhetimet[0];
    if (!udhetim) return Response.json({ error: "Udhëtimi nuk u gjet." }, { status: 404 });
    if (profili.roli === "shofer" && udhetim.shofer_id === profili.id) {
      const kerkesat = await sql`SELECT id, udhetar_id AS "udhetarId", status
        FROM udhetim_kerkesat WHERE udhetim_id = ${id} ORDER BY krijuar_me`;
      return Response.json({ rol: "shofer", vende: udhetim.vende, kerkesat }, { headers: { "Cache-Control": "no-store" } });
    }
    if (profili.roli === "shofer") return Response.json({ error: "Nuk ke leje për këtë udhëtim." }, { status: 403 });
    const kerkesat = await sql`SELECT id, status FROM udhetim_kerkesat
      WHERE udhetim_id = ${id} AND udhetar_id = ${profili.id}`;
    return Response.json({ rol: "udhetar", vende: udhetim.vende, kerkesaIme: kerkesat[0] ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Gjendja nuk mund të lexohet. Po rilidhemi." }, { status: 503 });
  }
}
