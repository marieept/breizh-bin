
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Nav from "../Nav";
import Header from "../Header";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

const MEDAILLES = [
  {
    couleur: "#8a9299",
    fond: "#edf0f2",
    emoji: "🥈",
    label: "2e",
    position: 1,
    hauteur: 120,
  },
  {
    couleur: "#d4a017",
    fond: "#fff4cf",
    emoji: "🥇",
    label: "1er",
    position: 0,
    hauteur: 160,
  },
  {
    couleur: "#a96b3c",
    fond: "#f8e6d8",
    emoji: "🥉",
    label: "3e",
    position: 2,
    hauteur: 100,
  },
];

export default function Classement() {
  const [classement, setClassement] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let actif = true;

    async function chargerClassement() {
      setChargement(true);
      setErreur(null);

      try {
        const maintenant = new Date();

        const debut = new Date(
          maintenant.getFullYear(),
          maintenant.getMonth(),
          1
        );

        const fin = new Date(
          maintenant.getFullYear(),
          maintenant.getMonth() + 1,
          1
        );

        const { data: communes, error: erreurCommunes } =
          await supabase.from("communes").select("id, nom");

        if (erreurCommunes) throw erreurCommunes;

        const { data: sorties, error: erreurSorties } =
          await supabase
            .from("sorties")
            .select("id, spot_id")
            .gte("date_heure", debut.toISOString())
            .lt("date_heure", fin.toISOString());

        if (erreurSorties) throw erreurSorties;

        let totaux = (communes || []).map((c) => ({
          id: c.id,
          nom: c.nom,
          kg: 0,
        }));

        if (sorties?.length) {
          const idsSpots = [
            ...new Set(sorties.map((s) => s.spot_id).filter(Boolean)),
          ];

          const { data: spots, error: erreurSpots } =
            await supabase
              .from("spots")
              .select("id, commune_id")
              .in("id", idsSpots);

          if (erreurSpots) throw erreurSpots;

          const communeParSpot = Object.fromEntries(
            (spots || []).map((s) => [s.id, s.commune_id])
          );

          const communeParSortie = Object.fromEntries(
            sorties.map((s) => [
              s.id,
              communeParSpot[s.spot_id],
            ])
          );

          const { data: declarations, error: erreurDeclarations } =
            await supabase
              .from("declarations")
              .select("sortie_id, kg")
              .in("sortie_id", sorties.map((s) => s.id));

          if (erreurDeclarations) throw erreurDeclarations;

          const totauxParCommune = {};

          (declarations || []).forEach((d) => {
            const communeId = communeParSortie[d.sortie_id];

            if (communeId == null) return;

            totauxParCommune[communeId] =
              (totauxParCommune[communeId] || 0) +
              Number(d.kg || 0);
          });

          totaux = totaux.map((c) => ({
            ...c,
            kg: totauxParCommune[c.id] || 0,
          }));
        }

        totaux.sort((a, b) => b.kg - a.kg);

        if (actif) setClassement(totaux);
      } catch (error) {
        if (actif) setErreur(error.message);
      } finally {
        if (actif) setChargement(false);
      }
    }

    chargerClassement();

    return () => {
      actif = false;
    };
  }, []);

  const mois = new Date().toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        background: BEIGE,
        color: "#1c2b2d",
      }}
    >
      <Header />

      <Nav />

      <main style={{ flex: 1, width: "100%", maxWidth: 680, margin: "0 auto", padding: "8px 16px 24px", boxSizing: "border-box" }}>
        <h1 style={{ fontSize: 26, margin: "8px 0" }}>
          Classement des communes
        </h1>

        <p style={{ color: "#666", fontSize: 14, margin: "0 0 16px" }}>
          Défi du mois · {mois}
        </p>

        <p style={{ color: "#555", textAlign: "center" }}>
          Quelle commune ramasse le plus de déchets ce mois-ci ?
        </p>

        {chargement && (
          <p style={{ textAlign: "center" }}>
            Calcul du classement…
          </p>
        )}

        {erreur && (
          <p style={{ color: "#b42318", textAlign: "center" }}>
            Erreur : {erreur}
          </p>
        )}

        {!chargement && !erreur && classement.length === 0 && (
          <p style={{ textAlign: "center" }}>
            Aucune commune enregistrée.
          </p>
        )}

        {!chargement && !erreur && classement.length > 0 && (
          <>
            <h2
              style={{
                textAlign: "center",
                color: TEAL,
                fontSize: 19,
                margin: "24px 0 16px",
              }}
            >
              🏆 Le podium du mois
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 8,
                alignItems: "end",
                marginBottom: 28,
              }}
            >
              {MEDAILLES.map((medaille) => {
                const commune = classement[medaille.position];

                return (
                  <div
                    key={medaille.label}
                    style={{
                      background: medaille.fond,
                      borderRadius: "14px 14px 8px 8px",
                      padding: "16px 6px",
                      textAlign: "center",
                      height: medaille.hauteur,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      border: `2px solid ${medaille.couleur}`,
                      boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                    }}
                  >
                    <div style={{ fontSize: 30 }}>
                      {medaille.emoji}
                    </div>

                    <strong style={{ color: medaille.couleur }}>
                      {medaille.label}
                    </strong>

                    <strong
                      style={{
                        fontSize: 14,
                        marginTop: 8,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {commune ? commune.nom : "—"}
                    </strong>

                    <span
                      style={{
                        fontSize: 13,
                        color: "#555",
                        marginTop: 6,
                      }}
                    >
                      {commune
                        ? `${commune.kg.toLocaleString("fr-FR", {
                            maximumFractionDigits: 1,
                          })} kg`
                        : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            <h2
              style={{
                fontSize: 18,
                color: TEAL,
                marginBottom: 14,
              }}
            >
              Classement complet
            </h2>

            {classement.map((commune, index) => (
              <div
                key={commune.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  background: "white",
                  padding: 16,
                  marginBottom: 10,
                  borderRadius: 14,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                }}
              >
                <strong
                  style={{
                    fontSize: 22,
                    color:
                      index === 0
                        ? "#d4a017"
                        : index === 1
                        ? "#8a9299"
                        : index === 2
                        ? "#a96b3c"
                        : TEAL,
                    minWidth: 32,
                  }}
                >
                  {index + 1}.
                </strong>

                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>
                    {commune.nom}
                  </strong>
                  <div style={{ color: "#777", fontSize: 12 }}>
                    {commune.kg.toLocaleString("fr-FR")} kg ramassés
                  </div>
                </div>

                <strong style={{ color: TEAL, fontSize: 18 }}>
                  {commune.kg.toLocaleString("fr-FR", {
                    maximumFractionDigits: 1,
                  })} kg
                </strong>
              </div>
            ))}
          </>
        )}
      </main>

    </div>
  );
}
