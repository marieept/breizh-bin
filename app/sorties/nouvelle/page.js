
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Nav from "../../Nav";

const TEAL = "#0f6b75";

const formulaireVide = {
  code: "",
  spot_id: "",
  date_heure: "",
  organisateur: "",
  description: "",
};

const champ = {
  width: "100%",
  padding: 12,
  borderRadius: 12,
  border: "1px solid #d8d2c6",
  fontSize: 16,
  boxSizing: "border-box",
  marginBottom: 12,
};

export default function NouvelleSortie() {
  const router = useRouter();

  const [spots, setSpots] = useState([]);
  const [form, setForm] = useState(formulaireVide);
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerSpots() {
      const { data } = await supabase
        .from("spots")
        .select("id, nom")
        .order("nom");

      if (actif) {
        setSpots(data || []);
      }
    }

    chargerSpots();

    return () => {
      actif = false;
    };
  }, []);

  useEffect(() => {
    setMinDate(
      new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    );

    // Réinitialise le formulaire à chaque montage de la page.
    setForm({ ...formulaireVide });
    setErreur(null);
    setEnvoi(false);
  }, []);

  const maj = (k) => (e) => {
    setForm((ancien) => ({
      ...ancien,
      [k]: e.target.value,
    }));
  };

  async function envoyer() {
    if (envoi) return;

    setErreur(null);

    if (
      !form.code ||
      !form.spot_id ||
      !form.date_heure ||
      !form.organisateur
    ) {
      setErreur("Merci de remplir tous les champs obligatoires.");
      return;
    }

    if (new Date(form.date_heure) < new Date()) {
      setErreur("La date doit être dans le futur.");
      return;
    }

    setEnvoi(true);

    const { error } = await supabase.rpc("creer_sortie", {
      p_code: form.code,
      p_spot_id: Number(form.spot_id),
      p_date_heure: new Date(form.date_heure).toISOString(),
      p_description: form.description,
      p_organisateur: form.organisateur,
    });

    setEnvoi(false);

    if (error) {
      setErreur(error.message);
      return;
    }

    // Vide les champs après l'enregistrement réussi.
    setForm({ ...formulaireVide });

    // Retourne à la liste des sorties.
    router.replace("/sorties");
    router.refresh();
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        background: "#f5f0e8",
        color: "#1c2b2d",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "12px 16px 4px",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: TEAL }}>
          Breizh &amp; Bin
        </span>

        <span style={{ fontSize: 13, color: "#555" }}>
          Rade de Brest
        </span>
      </header>

      <main style={{ flex: 1, padding: 16 }}>
        <h1 style={{ fontSize: 26, color: TEAL }}>
          Créer une sortie
        </h1>

        <label>Code organisateur *</label>
        <input
          style={champ}
          type="password"
          value={form.code}
          onChange={maj("code")}
        />

        <label>Spot *</label>
        <select
          style={champ}
          value={form.spot_id}
          onChange={maj("spot_id")}
        >
          <option value="">Choisir un spot</option>

          {spots.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nom}
            </option>
          ))}
        </select>

        <label>Date et heure *</label>
        <input
          style={champ}
          type="datetime-local"
          min={minDate}
          value={form.date_heure}
          onChange={maj("date_heure")}
        />

        <label>Votre nom *</label>
        <input
          style={champ}
          value={form.organisateur}
          onChange={maj("organisateur")}
        />

        <label>Description</label>
        <textarea
          style={{ ...champ, minHeight: 80 }}
          value={form.description}
          onChange={maj("description")}
        />

        {erreur && (
          <p style={{ color: "#b42318" }}>
            {erreur}
          </p>
        )}

        <button
          onClick={envoyer}
          disabled={envoi}
          style={{
            width: "100%",
            padding: 14,
            borderRadius: 999,
            border: "none",
            background: TEAL,
            color: "white",
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          {envoi ? "Envoi…" : "Créer la sortie"}
        </button>
      </main>

      <Nav />
    </div>
  );
}
