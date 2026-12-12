import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për njoftimet." }, { status: 401 });
    const sql = getSql();
    const [rows, counts] = await Promise.all([sql`SELECT n.id::TEXT AS id, n.kerkesa_id::TEXT AS "kerkesaId", n.pergjigje,
        n.lexuar_me IS NOT NULL AS lexuar, k.udhetim_id AS "udhetimId",
        u.nisja, u.destinacioni, u.ora
      FROM njoftimet n
      JOIN udhetim_kerkesat k ON k.id = n.kerkesa_id
      JOIN udhetimet u ON u.id = k.udhetim_id
      WHERE n.pranues_id = ${profili.id}
      ORDER BY n.krijuar_me DESC LIMIT 30`, sql`SELECT COUNT(*)::INT AS total FROM njoftimet
        WHERE pranues_id = ${profili.id} AND lexuar_me IS NULL`]);
    return Response.json({ njoftimet: rows, palexuara: counts[0]?.total ?? 0 }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Njoftimet nuk mund të lexohen." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  let data: unknown;
  try { data = await request.json(); } catch { return Response.json({ error: "Kërkesa nuk është e vlefshme." }, { status: 400 }); }
  const id = data && typeof data === "object" ? (data as { id?: unknown }).id : null;
  if (!(typeof id === "string" || typeof id === "number") || !/^[1-9]\d*$/.test(String(id))) {
    return Response.json({ error: "ID-ja e njoftimit nuk është e vlefshme." }, { status: 400 });
  }
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të shënuar njoftimin." }, { status: 401 });
    const sql = getSql();
    const rows = await sql`UPDATE njoftimet SET lexuar_me = COALESCE(lexuar_me, NOW())
      WHERE id = ${String(id)} AND pranues_id = ${profili.id} RETURNING id`;
    if (!rows.length) return Response.json({ error: "Njoftimi nuk u gjet." }, { status: 404 });
    return Response.json({ ok: true, lexuar: true });
  } catch {
    return Response.json({ error: "Njoftimi nuk u shënua si i lexuar." }, { status: 503 });
  }
}
