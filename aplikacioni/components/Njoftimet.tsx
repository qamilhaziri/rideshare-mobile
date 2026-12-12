"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Njoftim = {
  id: string;
  kerkesaId: string;
  pergjigje: "pranuar" | "refuzuar";
  lexuar: boolean;
  udhetimId: string;
  nisja: string;
  destinacioni: string;
  ora: string;
};

export function Njoftimet() {
  const pathname = usePathname();
  const [njoftimet, setNjoftimet] = useState<Njoftim[]>([]);
  const [palexuara, setPalexuara] = useState(0);

  useEffect(() => {
    if (pathname === "/java-08-test") return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const lexo = async () => {
      try {
        const response = await fetch("/api/njoftimet", { cache: "no-store" });
        if (response.ok) {
          const data = await response.json() as { njoftimet: Njoftim[]; palexuara: number };
          if (active) {
            setNjoftimet(data.njoftimet);
            setPalexuara(data.palexuara);
          }
        }
      } catch { /* Njoftimet e ruajtura mbeten të dukshme nëse leximi i radhës dështon. */ }
      if (active) timer = setTimeout(lexo, 5000);
    };
    const rifresko = () => { clearTimeout(timer); void lexo(); };
    void lexo();
    window.addEventListener("njoftimet-u-ndryshuan", rifresko);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("njoftimet-u-ndryshuan", rifresko);
    };
  }, [pathname]);

  if (!njoftimet.length) return null;
  return <aside className="mx-auto my-4 max-w-3xl rounded-xl border border-zinc-200 bg-white p-4" aria-label="Njoftimet e mia">
    <h2 className="font-semibold">Njoftimet {palexuara > 0 && <span aria-label={`${palexuara} palexuara`}>({palexuara} palexuara)</span>}</h2>
    <ul className="mt-2 space-y-2">
      {njoftimet.map((njoftim) => <li key={njoftim.id}>
        <Link className={njoftim.lexuar ? "text-zinc-600 underline" : "font-semibold underline"}
          href={`/udhetimi/${njoftim.udhetimId}?njoftim=${encodeURIComponent(njoftim.id)}&kerkesa=${encodeURIComponent(njoftim.kerkesaId)}#kerkesa-${encodeURIComponent(njoftim.kerkesaId)}`}>
          Shoferi {njoftim.pergjigje === "pranuar" ? "pranoi" : "refuzoi"} kërkesën për {njoftim.nisja} → {njoftim.destinacioni} ({njoftim.ora})
          {njoftim.lexuar ? " · E lexuar" : " · E re"}
        </Link>
      </li>)}
    </ul>
  </aside>;
}
