"use client";

import { useCallback, useEffect, useState } from "react";

type Kerkesa = { id: number; udhetarId?: string; status: "ne_pritje" | "pranuar" };
type Gjendja = { rol: "shofer" | "udhetar"; vende: number; kerkesat?: Kerkesa[]; kerkesaIme?: Kerkesa | null };

export function GjendjaUdhetimit({ udhetimId, vendeFillestare }: { udhetimId: string; vendeFillestare: number }) {
  const [gjendja, setGjendja] = useState<Gjendja | null>(null);
  const [dukeLexuar, setDukeLexuar] = useState(true);
  const [offline, setOffline] = useState(false);
  const [dukeVepruar, setDukeVepruar] = useState(false);
  const [mesazh, setMesazh] = useState("");

  const lexo = useCallback(async () => {
    try {
      const response = await fetch(`/api/udhetimet/${udhetimId}/gjendja`, { cache: "no-store" });
      if (!response.ok) throw new Error("Gjendja nuk u lexua.");
      const data = await response.json() as Gjendja;
      setGjendja(data);
      setOffline(false);
      setDukeLexuar(false);
    } catch {
      setOffline(true);
      setDukeLexuar(false);
    }
  }, [udhetimId]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    let inFlight = false;
    let refreshAfterRequest = false;
    const tick = async () => {
      if (!active) return;
      if (inFlight) { refreshAfterRequest = true; return; }
      inFlight = true;
      await lexo();
      inFlight = false;
      if (active && refreshAfterRequest) {
        refreshAfterRequest = false;
        void tick();
      } else if (active) timer = setTimeout(tick, 5000);
    };
    const rikthe = () => { if (active) { setOffline(true); clearTimeout(timer); void tick(); } };
    const humbiRrjetin = () => setOffline(true);
    void tick();
    window.addEventListener("online", rikthe);
    window.addEventListener("offline", humbiRrjetin);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("online", rikthe);
      window.removeEventListener("offline", humbiRrjetin);
    };
  }, [lexo]);

  async function vepro(url: string, body?: object) {
    if (offline || dukeVepruar) return;
    setDukeVepruar(true);
    setMesazh("");
    try {
      const response = await fetch(url, {
        method: "POST",
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Veprimi nuk u ruajt.");
      setMesazh(body ? "Kërkesa u dërgua." : "Pranimi u ruajt.");
      await lexo();
    } catch (error) {
      setMesazh(error instanceof Error ? error.message : "Veprimi nuk u ruajt.");
    } finally { setDukeVepruar(false); }
  }

  const vende = gjendja?.vende ?? vendeFillestare;
  const kerkesaIme = gjendja?.kerkesaIme;
  return <section id="kerkesa" className="mt-6 rounded-xl border border-zinc-200 bg-white p-4" aria-live="polite">
    <h2 className="text-lg font-semibold">Kërkesa dhe vendet</h2>
    <p>Vende të lira: <strong>{vende}</strong></p>
    {dukeLexuar && <p>Po lexoj gjendjen e serverit…</p>}
    {offline && <p role="status" className="text-amber-800">Po rilidhemi · të dhënat e fundit ruhen në ekran. Veprimet janë bllokuar.</p>}
    {mesazh && <p role="status">{mesazh}</p>}
    {gjendja?.rol === "udhetar" && <>
      <p>Kërkesa ime: {kerkesaIme ? kerkesaIme.status === "pranuar" ? "U pranua · vendi u konfirmua" : "Në pritje" : "Pa kërkesë"}</p>
      {!kerkesaIme && <button type="button" disabled={dukeVepruar || offline || vende < 1}
        onClick={() => void vepro(`/api/udhetimet/${udhetimId}/kerkesa`)}
        className="mt-2 rounded-md bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">
        {dukeVepruar ? "Po dërgohet…" : "Kërko një vend"}
      </button>}
    </>}
    {gjendja?.rol === "shofer" && (gjendja.kerkesat?.length ? <ul className="mt-2 space-y-3">
      {gjendja.kerkesat.map((kerkesa) => <li key={kerkesa.id}>
        Kërkesa {kerkesa.id}: {kerkesa.status === "pranuar" ? "U pranua" : "Në pritje"}
        {kerkesa.status === "ne_pritje" && <button type="button" disabled={dukeVepruar || offline || vende < 1}
          onClick={() => void vepro(`/api/kerkesat/${kerkesa.id}/prano`)}
          className="ml-3 rounded-md bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">
          {dukeVepruar ? "Po ruhet…" : "Prano kërkesën"}
        </button>}
      </li>)}
    </ul> : <p>Nuk ka kërkesa ende.</p>)}
  </section>;
}
