"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ETATS, etat } from "@/lib/etat";
import Nav from "../Nav";
import Header from "../Header";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

export default function Sorties() {
  const [sorties, setSorties] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [commune, setCommune] = useState("Toutes");

  const [nb, setNb] = useState({});

  const [passees, setPassees] = useState([]);

  useEffect(() => {
    supabase
      .from("sorties")
      .select("id, date_heure, organisateur, description, spots(nom, derniere_collecte, communes(nom))")
      .gte("date_heure", new Date().toISOString())
      .order("date_heure", { ascending: true })
      .then(({ data, error }) => {
        if (error) setErreur(error.message);
        else setSorties(data);
        setChargement(false);
      });

    supabase.rpc("nb_inscrits").then(({ data }) => {
      const m = {};
      (data || []).forEach((r) => { m[r.sortie_id] = Number(r.nb); });
      setNb(m);
    });

    supabase
      .from("sorties")
      .select("id, date_heure, organisateur, description, spots(nom, derniere_collecte, communes(nom))")
      .lt("date_heure", new Date().toISOString())
      .order("date_heure", { ascending: false })
      .limit(10)
      .then(({ data }) => setPassees(data || []));
  }, []);

  const communes = [
    "Toutes",
    ...new Set(
      [...sorties, ...passees]
        .map((s) => s.spots?.communes?.nom)
        .filter(Boolean)
    ),
  ];
  const visibles = sorties.filter((s) => commune === "Toutes" || s.spots?.communes?.nom === commune);
  const passeesVisibles = passees.filter((s) => commune === "Toutes" || s.spots?.communes?.nom === commune);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "clip",
        boxSizing: "border-box",
        background: BEIGE,
        color: "#1c2b2d",
      }}
    >
      {/* En-tête + Navigation fixes en haut au scroll */}
      <div style={{ position: "sticky", top: 0, zIndex: 1100, width: "100%" }}>
        <Header />
        <Nav />
      </div>

      <main style={{ flex: 1, width: "100%", maxWidth: 680, margin: "0 auto", padding: "8px 16px 24px", boxSizing: "border-box" }}>
        <h1 style={{ fontSize: 26, margin: "8px 0" }}>Prochaines sorties</h1>

        <Link
          href="/sorties/nouvelle"
          style={{ display: "inline-block", padding: "8px 16px", borderRadius: 999, background: TEAL, color: "white", fontWeight: 600, fontSize: 14, textDecoration: "none" }}
        >
          + Créer une sortie
        </Link>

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

        {chargement && <p>Chargement…</p>}
        {erreur && <p>Erreur : {erreur}</p>}
        {!chargement && !erreur && visibles.length === 0 && <p>Aucune sortie à venir.</p>}

        {visibles.map((s) => {
          const d = new Date(s.date_heure);
          const e = ETATS[etat(s.spots?.derniere_collecte)];
          return (
            <Link
              key={s.id}
              href={`/sorties/${s.id}`}
              style={{ display: "block", textDecoration: "none", color: "inherit", background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)", boxSizing: "border-box" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong>
                  {d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </strong>
                <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 10px", borderRadius: 999, background: e.badgeBg, color: e.badgeText }}>
                  {e.label}
                </span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, margin: "4px 0" }}>{s.spots?.nom}</div>
              <div style={{ fontSize: 14, color: "#555" }}>
                {s.spots?.communes?.nom} · organisé par {s.organisateur}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: TEAL, marginTop: 4 }}>
                {nb[s.id] || 0} inscrit{(nb[s.id] || 0) > 1 ? "s" : ""}
              </div>
              {s.description && (
                <div style={{ fontSize: 14, color: "#444", marginTop: 6 }}>{s.description}</div>
              )}
            </Link>
          );
        })}

        {passeesVisibles.length > 0 && (
          <>
            <h2 style={{ fontSize: 20, margin: "24px 0 0" }}>Sorties passées</h2>
            {passeesVisibles.map((s) => {
              const d = new Date(s.date_heure);
              return (
                <Link
                  key={s.id}
                  href={`/sorties/${s.id}`}
                  style={{ display: "block", textDecoration: "none", color: "inherit", background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)", boxSizing: "border-box" }}
                >
                  <strong>{d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</strong>
                  <div style={{ fontSize: 18, fontWeight: 700, margin: "4px 0" }}>{s.spots?.nom}</div>
                  <div style={{ fontSize: 14, color: "#555" }}>{s.spots?.communes?.nom} · organisé par {s.organisateur}</div>
                </Link>
              );
            })}
          </>
        )}
      </main>
    </div>
  );
}