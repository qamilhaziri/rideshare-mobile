import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të ruajtur të preferuarat." }, { status: 401 });
    const sql = getSql();
    const rows = await sql`SELECT udhetim_id FROM udhetimet_favorite WHERE github_id = ${profili.id}`;
    return Response.json({ ids: rows.map((row) => row.udhetim_id) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Të preferuarat nuk mund të lexohen tani." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  let payload: unknown;
  try { payload = await request.json(); } catch { return Response.json({ error: "Kërkesë e pavlefshme." }, { status: 400 }); }
  if (!payload || typeof payload !== "object") return Response.json({ error: "Kërkesë e pavlefshme." }, { status: 400 });
  const { udhetimId, favorit } = payload as { udhetimId?: unknown; favorit?: unknown };
  if (typeof udhetimId !== "string" || !/^[1-3]$/.test(udhetimId) || typeof favorit !== "boolean") {
    return Response.json({ error: "Udhëtimi ose veprimi nuk është i vlefshëm." }, { status: 400 });
  }
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të ruajtur të preferuarat." }, { status: 401 });
    const sql = getSql();
    if (favorit) {
      await sql`INSERT INTO udhetimet_favorite (github_id, udhetim_id)
        SELECT ${profili.id}, id FROM udhetimet WHERE id = ${udhetimId}
        ON CONFLICT (github_id, udhetim_id) DO NOTHING`;
    } else {
      await sql`DELETE FROM udhetimet_favorite WHERE github_id = ${profili.id} AND udhetim_id = ${udhetimId}`;
    }
    return Response.json({ ok: true, favorit });
  } catch {
    return Response.json({ error: "Ruajtja dështoi. Gjendja u kthye; provo përsëri." }, { status: 503 });
  }
}
