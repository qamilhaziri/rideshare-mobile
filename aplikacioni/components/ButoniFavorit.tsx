"use client";

import { useState } from "react";

export function ButoniFavorit({
  udhetimId,
  fillimisht = false,
}: {
  udhetimId: string;
  fillimisht?: boolean;
}) {
  const [favorit, setFavorit] = useState(fillimisht);
  const [dukeRuajtur, setDukeRuajtur] = useState(false);
  const [gabim, setGabim] = useState("");

  async function ndrysho() {
    if (dukeRuajtur) return;
    const gjendjaEVjeter = favorit;
    const gjendjaEVendosur = !gjendjaEVjeter;
    setFavorit(gjendjaEVendosur);
    setDukeRuajtur(true);
    setGabim("");
    try {
      const pergjigjja = await fetch("/api/favoritet", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ udhetimId, favorit: gjendjaEVendosur }),
      });
      if (!pergjigjja.ok) {
        const eDhena = await pergjigjja.json().catch(() => null);
        throw new Error(eDhena?.error ?? "Nuk u ruajt ndryshimi.");
      }
    } catch (error) {
      setFavorit(gjendjaEVjeter);
      setGabim(error instanceof Error ? error.message : "Nuk u ruajt ndryshimi.");
    } finally {
      setDukeRuajtur(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={ndrysho} disabled={dukeRuajtur}
        aria-pressed={favorit} aria-label={favorit ? "Hiqe nga të preferuarat" : "Ruaje te të preferuarat"}
        className="mt-3 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium disabled:opacity-60">
        {dukeRuajtur ? "Duke ruajtur…" : favorit ? "♥ E preferuar" : "♡ Ruaj te të preferuarat"}
      </button>
      {gabim && <p role="alert" className="mt-2 text-sm text-red-700">{gabim} Mund ta provosh përsëri.</p>}
    </div>
  );
}
