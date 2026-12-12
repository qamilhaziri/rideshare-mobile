import { Vendtakimi } from "@/components/Vendtakimi";

export default function Java08Test() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <p className="text-sm text-zinc-500">Prova lokale · pa login dhe databazë</p>
      <h1 className="mt-2 text-2xl font-bold">RideShare · Java 8</h1>
      <p className="mt-3">Udhëtarja Arta</p>
      <article className="mt-3 rounded-xl border border-zinc-200 bg-white p-4">
        <p className="font-semibold">Ferizaj → Kolegji AAB</p>
        <p className="mt-1 text-sm text-zinc-600">Shoferi Dritoni · Udhëtimi 2 · 08:15 · 2 vende</p>
      </article>
      <Vendtakimi />
    </main>
  );
}
