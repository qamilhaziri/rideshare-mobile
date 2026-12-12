"use client";

import { useState, type FormEvent } from "react";

type GjendjaVendndodhjes = "idle" | "loading" | "success" | "denied" | "timeout" | "unavailable";

const mesazhet: Record<GjendjaVendndodhjes, string> = {
  idle: "Vendndodhja kërkohet vetëm pasi ta shtypësh butonin.",
  loading: "Po kërkoj vendndodhjen…",
  success: "Pika e nisjes u mor. Mund ta përdorësh ose të shkruash vendtakimin.",
  denied: "Leja u refuzua. Mund ta shkruash vendtakimin.",
  timeout: "Kërkesa për vendndodhje skadoi. Mund ta shkruash vendtakimin.",
  unavailable: "Vendndodhja nuk mbështetet ose nuk u gjet. Mund ta shkruash vendtakimin.",
};

export function Vendtakimi() {
  const [draft, setDraft] = useState("");
  const [konfirmuar, setKonfirmuar] = useState("");
  const [gabim, setGabim] = useState("");
  const [gjendja, setGjendja] = useState<GjendjaVendndodhjes>("idle");
  const [saktesia, setSaktesia] = useState<number | null>(null);

  function konfirmo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) {
      setGabim("Shkruaj vendtakimin para se ta konfirmosh.");
      return;
    }
    setKonfirmuar(value);
    setGabim("");
  }

  function perdorVendndodhjen() {
    setGabim("");
    setSaktesia(null);
    setGjendja("loading");
    if (!navigator.geolocation) {
      setGjendja("unavailable");
      return;
    }
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSaktesia(Math.round(position.coords.accuracy));
          setKonfirmuar("Vendndodhja ime");
          setGjendja("success");
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) setGjendja("denied");
          else if (error.code === error.TIMEOUT) setGjendja("timeout");
          else setGjendja("unavailable");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    } catch {
      setGjendja("unavailable");
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-4" aria-labelledby="vendtakimi-title">
      <h2 id="vendtakimi-title" className="text-lg font-semibold">Zgjidh vendtakimin</h2>
      <button type="button" data-testid="locate-me" onClick={perdorVendndodhjen}
        disabled={gjendja === "loading"} className="mt-3 rounded-md border border-zinc-300 px-3 py-2 disabled:opacity-60">
        {gjendja === "loading" ? "Po kërkohet…" : "Përdor vendndodhjen time"}
      </button>
      <p data-testid="location-status" data-state={gjendja} role="status" className="mt-2 text-sm text-zinc-600">{mesazhet[gjendja]}</p>
      <p className="text-sm text-zinc-600">Saktësia: <span data-testid="location-accuracy">{saktesia === null ? "—" : `${saktesia} m`}</span></p>
      <form onSubmit={konfirmo} className="mt-4 grid gap-2">
        <label htmlFor="meeting-input">Ose shkruaj vendtakimin</label>
        <input id="meeting-input" data-testid="meeting-input" value={draft}
          onChange={(event) => { setDraft(event.target.value); setGabim(""); }}
          placeholder="p.sh. Biblioteka" className="rounded-md border border-zinc-300 px-3 py-2" />
        <button type="submit" data-testid="confirm-meeting" className="w-fit rounded-md bg-zinc-900 px-3 py-2 text-white">
          Konfirmo në telefon
        </button>
        <p data-testid="meeting-error" role="alert" className="min-h-5 text-sm text-red-700">{gabim}</p>
      </form>
      <div className="mt-4 rounded-lg bg-zinc-50 p-3">
        <h3 className="font-medium">Vendtakimi i konfirmuar</h3>
        <p data-testid="confirmed-meeting" className="mt-1">{konfirmuar || "Ende pa zgjedhje"}</p>
      </div>
      <p className="mt-2 text-xs text-zinc-500">Zgjedhja ruhet vetëm në këtë pajisje dhe nuk dërgohet te shoferi.</p>
    </section>
  );
}
