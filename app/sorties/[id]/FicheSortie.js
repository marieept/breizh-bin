"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ETATS, etat } from "@/lib/etat";
import Nav from "../../Nav";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

const champ = { width: "100%", padding: 12, borderRadius: 12, border: "1px solid #d8d2c6", fontSize: 16, boxSizing: "border-box", marginBottom: 12 };

export default function FicheSortie() {
  const { id } = useParams();
  const [sortie, setSortie] = useState(null);
  const [inscrits, setInscrits] = useState([]);
  const [declaration, setDeclaration] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(true);

  const [pseudo, setPseudo] = useState("");
  const [email, setEmail] = useState("");
  const [erreurInsc, setErreurInsc] = useState(null);
  const [okInsc, setOkInsc] = useState(false);
  const [envoiInsc, setEnvoiInsc] = useState(false);

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase
        .from("sorties")
        .select("id, date_heure, organisateur, description, spots(nom, latitude, longitude, derniere_collecte, communes(nom))")
        .eq("id", id)
        .maybeSingle();

      if (error) setErreur(error.message);
      else if (!data) setErreur("Sortie introuvable.");
      else setSortie(data);

      const { data: ins } = await supabase.rpc("inscrits_sortie", { p_sortie_id: Number(id) });
      setInscrits(ins || []);

      const { data: decl } = await supabase
        .from("declarations")
        .select("participants, sacs, kg")
        .eq("sortie_id", id)
        .maybeSingle();
      setDeclaration(decl);

      setChargement(false);
    }
    charger();
  }, [id]);

  const d = sortie ? new Date(sortie.date_heure) : null;
  const e = sortie ? ETATS[etat(sortie.spots?.derniere_collecte)] : null;

  async function rechargerInscrits() {
    const { data } = await supabase.rpc("inscrits_sortie", { p_sortie_id: Number(id) });
    setInscrits(data || []);
  }

  async function sinscrire() {
    setErreurInsc(null);
    setOkInsc(false);
    if (pseudo.trim().length < 2 || !email.includes("@")) {
      setErreurInsc("Entre un pseudo (2 caractères minimum) et un email valide.");
      return;
    }
    setEnvoiInsc(true);
    const { error } = await supabase.rpc("sinscrire", {
      p_sortie_id: Number(id),
      p_pseudo: pseudo,
      p_email: email,
    });
    setEnvoiInsc(false);
    if (error) {
      setErreurInsc(error.message);
      return;
    }
    setOkInsc(true);
    setPseudo("");
    setEmail("");
    rechargerInscrits();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh", background: BEIGE, color: "#1c2b2d" }}>
      <header style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px 4px" }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: TEAL }}>Breizh &amp; Bin</span>
        <span style={{ fontSize: 13, color: "#555" }}>Rade de Brest</span>
      </header>

      <main style={{ flex: 1, padding: "0 16px 16px" }}>
        <Link href="/sorties" style={{ color: TEAL, fontSize: 14, textDecoration: "none" }}>
          ← Retour aux sorties
        </Link>

        {chargement && <p>Chargement…</p>}
        {erreur && <p style={{ color: "#b42318" }}>{erreur}</p>}

        {sortie && (
          <>
            <div style={{ background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong>
                  {d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · {d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </strong>
                <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 10px", borderRadius: 999, background: e.badgeBg, color: e.badgeText }}>
                  {e.label}
                </span>
              </div>
              <h1 style={{ fontSize: 24, margin: "8px 0 4px", color: TEAL }}>{sortie.spots?.nom}</h1>
              <div style={{ fontSize: 14, color: "#555" }}>
                {sortie.spots?.communes?.nom} · organisé par {sortie.organisateur}
              </div>
              {sortie.description && (
                <p style={{ fontSize: 15, color: "#444", marginBottom: 0 }}>{sortie.description}</p>
              )}
              <a
                href={`https://www.openstreetmap.org/?mlat=${sortie.spots?.latitude}&mlon=${sortie.spots?.longitude}#map=16/${sortie.spots?.latitude}/${sortie.spots?.longitude}`}
                target="_blank"
                rel="noreferrer"
                style={{ display: "inline-block", marginTop: 12, color: TEAL, fontWeight: 600, fontSize: 14 }}
              >
                Voir sur la carte
              </a>
            </div>

            <div style={{ background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)" }}>
              <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>
                Inscrits ({inscrits.length})
              </h2>
              {inscrits.length === 0 ? (
                <p style={{ margin: 0, color: "#555", fontSize: 14 }}>Personne pour l&apos;instant, sois le premier !</p>
              ) : (
                <p style={{ margin: 0, fontSize: 14 }}>{inscrits.map((i) => i.pseudo).join(", ")}</p>
              )}
              {d > new Date() && (
                <div style={{ marginTop: 16 }}>
                  <h3 style={{ fontSize: 16, margin: "0 0 8px" }}>Je m&apos;inscris</h3>
                  <input
                    style={champ}
                    placeholder="Pseudo"
                    value={pseudo}
                    onChange={(ev) => setPseudo(ev.target.value)}
                  />
                  <input
                    style={champ}
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                  />
                  {erreurInsc && <p style={{ color: "#b42318", margin: "0 0 8px" }}>{erreurInsc}</p>}
                  {okInsc && <p style={{ color: "#1f6b3a", margin: "0 0 8px" }}>Inscription enregistrée, à bientôt !</p>}
                  <button
                    onClick={sinscrire}
                    disabled={envoiInsc}
                    style={{ width: "100%", padding: 14, borderRadius: 999, border: "none", background: TEAL, color: "white", fontWeight: 700, fontSize: 16 }}
                  >
                    {envoiInsc ? "Envoi…" : "S'inscrire"}
                  </button>
                  <p style={{ fontSize: 12, color: "#777", margin: "8px 0 0" }}>
                    Ton email sert uniquement à te prévenir en cas de changement et n&apos;est jamais affiché.
                  </p>
                </div>
              )}
            </div>

            {declaration && (
              <div style={{ background: "white", borderRadius: 16, padding: 16, marginTop: 12, boxShadow: "0 1px 4px rgba(0,0,0,.1)" }}>
                <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Résultat de la sortie</h2>
                <p style={{ margin: 0, fontSize: 14 }}>
                  {declaration.participants} participants · {declaration.sacs} sacs · {declaration.kg} kg
                </p>
              </div>
            )}
            {/* Le formulaire de déclaration arrive à l'étape 4 */}
          </>
        )}
      </main>

      <Nav />
    </div>
  );
}