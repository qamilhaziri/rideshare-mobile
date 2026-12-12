import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[1-9]\d{0,18}$/.test(id) || (id.length === 19 && id > "9223372036854775807")) {
    return Response.json({ error: "Kërkesa nuk është e vlefshme." }, { status: 400 });
  }
  try {
    const profili = await profiliIm();
    if (!profili) return Response.json({ error: "Hyr me GitHub për të pranuar kërkesën." }, { status: 401 });
    if (profili.roli !== "shofer") return Response.json({ error: "Vetëm shoferi mund ta pranojë kërkesën." }, { status: 403 });
    const sql = getSql();
    const rows = await sql`SELECT prano_udhetim_kerkese(${id}::BIGINT, ${profili.id}) AS rezultat`;
    const rezultat = rows[0]?.rezultat;
    if (rezultat === "pranuar" || rezultat === "ishte_pranuar") return Response.json({ ok: true, rezultat });
    if (rezultat === "pa_vende") return Response.json({ error: "Nuk ka vende të lira." }, { status: 409 });
    if (rezultat === "ndaluar") return Response.json({ error: "Nuk ke leje për këtë udhëtim." }, { status: 403 });
    return Response.json({ error: "Kërkesa nuk u gjet ose nuk është në pritje." }, { status: 404 });
  } catch {
    return Response.json({ error: "Pranimi nuk u ruajt. Provo përsëri." }, { status: 503 });
  }
}
