"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Nav from "../Nav";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

export default function Sorties() {
  const [sorties, setSorties] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [commune, setCommune] = useState("Toutes");

  useEffect(() => {
    supabase
      .from("sorties")
      .select("id, date_heure, organisateur, spots(nom, communes(nom))")
      .gte("date_heure", new Date().toISOString())
      .order("date_heure", { ascending: true })
      .then(({ data, error }) => {
        if (error) setErreur(error.message);
        else setSorties(data);
      });
  }, []);

  const communes = ["Toutes", ...new Set(sorties.map((s) => s.spots?.communes?.nom).filter(Boolean))];
  const visibles = sorties.filter((s) => commune === "Toutes" || s.spots?.communes?.nom === commune);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh", background: BEIGE }}>
      <header style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px 4px" }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: TEAL }}>Breizh &amp; Bin</span>
        <span style={{ fontSize: 13, color: "#555" }}>Rade de Brest</span>
      </header>

      <main style={{ flex: 1, padding: "0 16px 16px" }}>
        <h1 style={{ fontSize: 26, margin: "8px 0" }}>Prochaines sorties</h1>
        <a href="/sorties/nouvelle" style={{ color: TEAL, fontWeight: 600 }}>+ Créer une sortie</a>

        <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "12px 0 8px" }}>
          {communes.map((c) => (
            <button
              key={c}
              onClick={() => setCommune(c)}
              style={{
                flex: "0 0 auto", padding: "8px 16px", borderRadius: 999,
                border: `1px solid ${c === commune ? TEAL : "#d8d2c6"}`,
                background: c === commune ? TEAL : "white",
                color: c === commune ? "white" : "#222", fontWeight: 600, fontSize: 14,
              }}
            >
              {c}
            </button>
          ))}
        </div>

        {erreur && <p>Erreur : {erreur}</p>}
        {!erreur && visibles.length === 0 && <p>Aucune sortie à venir.</p>}

        {visibles.map((s) => {
          const d = new Date(s.date_heure);
          return (
            <div key={s.id} style={{ background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)" }}>
              <div style={{ fontWeight: 700 }}>
                {d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, margin: "4px 0" }}>{s.spots?.nom}</div>
              <div style={{ fontSize: 14, color: "#555" }}>
                {s.spots?.communes?.nom} · organisé par {s.organisateur}
              </div>
            </div>
          );
        })}
      </main>

      <Nav />
    </div>
  );
}