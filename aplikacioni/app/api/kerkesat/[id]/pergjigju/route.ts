import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d{0,18}$/.test(id) || (id.length === 19 && id > "9223372036854775807")) {
    return Response.json({ error: "Kërkesa nuk është e vlefshme." }, { status: 400 });
  }
  let data: unknown;
  try { data = await request.json(); } catch { return Response.json({ error: "Përgjigjja nuk është e vlefshme." }, { status: 400 }); }
  if (!data || typeof data !== "object" || !["pranuar", "refuzuar"].includes(String((data as { pergjigje?: unknown }).pergjigje))) {
    return Response.json({ error: "Zgjidh pranim ose refuzim." }, { status: 400 });
  }
  const pergjigje = (data as { pergjigje: "pranuar" | "refuzuar" }).pergjigje;
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për t'u përgjigjur." }, { status: 401 });
    if (profili.roli !== "shofer") return Response.json({ error: "Vetëm shoferi mund të përgjigjet." }, { status: 403 });
    const sql = getSql();
    const rows = await sql`SELECT pergjigju_udhetim_kerkese(${id}::BIGINT, ${profili.id}, ${pergjigje}) AS rezultat`;
    const rezultat = rows[0]?.rezultat;
    if (rezultat === "pranuar" || rezultat === "refuzuar" || rezultat === `ishte_${pergjigje}`)
      return Response.json({ ok: true, rezultat });
    if (rezultat === "pa_vende") return Response.json({ error: "Nuk ka vende të lira." }, { status: 409 });
    if (rezultat === "ndaluar") return Response.json({ error: "Nuk ke leje për këtë udhëtim." }, { status: 403 });
    return Response.json({ error: "Kërkesa tashmë mori përgjigje ose nuk u gjet." }, { status: 409 });
  } catch {
    return Response.json({ error: "Përgjigjja nuk u ruajt. Provo përsëri." }, { status: 503 });
  }
}
