"use client";

import { useCallback, useEffect, useState } from "react";

type Kerkesa = { id: number; udhetarId?: string; status: "ne_pritje" | "pranuar" | "refuzuar" };
type Gjendja = { rol: "shofer" | "udhetar"; vende: number; kerkesat?: Kerkesa[]; kerkesaIme?: Kerkesa | null };

export function GjendjaUdhetimit({ udhetimId, vendeFillestare, njoftimId, kerkesaFokusId }: {
  udhetimId: string;
  vendeFillestare: number;
  njoftimId?: string;
  kerkesaFokusId?: string;
}) {
  const [gjendja, setGjendja] = useState<Gjendja | null>(null);
  const [dukeLexuar, setDukeLexuar] = useState(true);
  const [offline, setOffline] = useState(false);
  const [dukeVepruar, setDukeVepruar] = useState(false);
  const [mesazh, setMesazh] = useState("");
  const [mesazhNjoftimi, setMesazhNjoftimi] = useState("");

  useEffect(() => {
    if (!njoftimId) return;
    fetch("/api/njoftimet", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: njoftimId }),
    }).then((response) => {
      if (!response.ok) throw new Error("Njoftimi nuk u shënua si i lexuar.");
      setMesazhNjoftimi("Njoftimi u hap dhe u shënua si i lexuar.");
      window.dispatchEvent(new Event("njoftimet-u-ndryshuan"));
    }).catch(() => setMesazhNjoftimi("Njoftimi mbetet i palexuar. Provo përsëri nga lista e njoftimeve."));
  }, [njoftimId]);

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Veprimi nuk u ruajt.");
      setMesazh(body && "pergjigje" in body ? "Përgjigjja u ruajt." : "Kërkesa u dërgua.");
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
    {mesazhNjoftimi && <p role="status">{mesazhNjoftimi}</p>}
    {gjendja?.rol === "udhetar" && <>
      <p id={kerkesaFokusId ? `kerkesa-${kerkesaFokusId}` : undefined}>Kërkesa ime{kerkesaIme ? ` #${kerkesaIme.id}` : ""}: {kerkesaIme ? kerkesaIme.status === "pranuar" ? "U pranua · vendi u konfirmua" : kerkesaIme.status === "refuzuar" ? "U refuzua" : "Në pritje" : "Pa kërkesë"}</p>
      {!kerkesaIme && <button type="button" disabled={dukeVepruar || offline || vende < 1}
        onClick={() => void vepro(`/api/udhetimet/${udhetimId}/kerkesa`)}
        className="mt-2 rounded-md bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">
        {dukeVepruar ? "Po dërgohet…" : "Kërko një vend"}
      </button>}
    </>}
    {gjendja?.rol === "shofer" && (gjendja.kerkesat?.length ? <ul className="mt-2 space-y-3">
      {gjendja.kerkesat.map((kerkesa) => <li key={kerkesa.id} id={String(kerkesa.id) === kerkesaFokusId ? `kerkesa-${kerkesa.id}` : undefined}>
        Kërkesa {kerkesa.id}: {kerkesa.status === "pranuar" ? "U pranua" : kerkesa.status === "refuzuar" ? "U refuzua" : "Në pritje"}
        {kerkesa.status === "ne_pritje" && <span className="ml-3 inline-flex gap-2">
          <button type="button" disabled={dukeVepruar || offline || vende < 1}
            onClick={() => void vepro(`/api/kerkesat/${kerkesa.id}/pergjigju`, { pergjigje: "pranuar" })}
            className="rounded-md bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">
            {dukeVepruar ? "Po ruhet…" : "Prano"}
          </button>
          <button type="button" disabled={dukeVepruar || offline}
            onClick={() => void vepro(`/api/kerkesat/${kerkesa.id}/pergjigju`, { pergjigje: "refuzuar" })}
            className="rounded-md border border-zinc-300 px-3 py-2 disabled:opacity-50">Refuzo</button>
        </span>}
      </li>)}
    </ul> : <p>Nuk ka kërkesa ende.</p>)}
  </section>;
}
