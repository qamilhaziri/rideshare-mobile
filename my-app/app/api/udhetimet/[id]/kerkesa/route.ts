import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id)) return Response.json({ error: "Udhëtimi nuk është i vlefshëm." }, { status: 400 });
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të kërkuar vend." }, { status: 401 });
    if (profili.roli !== "udhetar") return Response.json({ error: "Vetëm udhëtari mund të kërkojë vend." }, { status: 403 });
    const sql = getSql();
    const rows = await sql`INSERT INTO udhetim_kerkesat (udhetim_id, udhetar_id)
      SELECT u.id, ${profili.id} FROM udhetimet u WHERE u.id = ${id}
        AND (u.vende > 0 OR EXISTS (SELECT 1 FROM udhetim_kerkesat k
          WHERE k.udhetim_id = u.id AND k.udhetar_id = ${profili.id}))
      ON CONFLICT (udhetim_id, udhetar_id) DO UPDATE SET udhetim_id = EXCLUDED.udhetim_id
      RETURNING id, status`;
    if (!rows.length) return Response.json({ error: "Udhëtimi nuk u gjet ose nuk ka vende të lira." }, { status: 409 });
    return Response.json({ kerkesa: rows[0] }, { status: 201 });
  } catch {
    return Response.json({ error: "Kërkesa nuk u ruajt. Provo përsëri." }, { status: 503 });
  }
}
