
"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import { supabase } from "@/lib/supabase";
import "leaflet/dist/leaflet.css";
import Nav from "./Nav";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

const ETATS = {
  rouge: {
    label: "Rouge",
    fill: "#d64545",
    badgeBg: "#fde2e2",
    badgeText: "#b42318",
  },
  orange: {
    label: "Orange",
    fill: "#e8a82e",
    badgeBg: "#fdf0cf",
    badgeText: "#8a5a00",
  },
  vert: {
    label: "Vert",
    fill: "#2e8b57",
    badgeBg: "#d8f0df",
    badgeText: "#1f6b3a",
  },
};

function joursDepuis(date) {
  if (!date) return null;

  return Math.floor(
    (Date.now() - new Date(date).getTime()) / 86400000
  );
}

function etat(date) {
  const j = joursDepuis(date);

  if (j === null || j >= 90) return "rouge";
  if (j >= 30) return "orange";

  return "vert";
}

function texteEtat(date) {
  const j = joursDepuis(date);

  if (j === null) return "aucune collecte enregistrée";
  if (j >= 90) return "aucune collecte depuis plus de 90 jours";

  return `dernière collecte il y a ${j} jour${j > 1 ? "s" : ""}`;
}

export default function Carte() {
  const [spots, setSpots] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [commune, setCommune] = useState("Toutes");
  const [couleur, setCouleur] = useState("Toutes");
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    let actif = true;

    async function chargerSpots() {
      const { data, error } = await supabase
        .from("spots")
        .select(
          "id, nom, latitude, longitude, derniere_collecte, communes(nom)"
        );

      if (!actif) return;

      if (error) {
        setErreur(error.message);
        setSpots([]);
      } else {
        setSpots(data || []);
        setErreur(null);
      }
    }

    chargerSpots();

    return () => {
      actif = false;
    };
  }, []);

  const communes = [
    "Toutes",
    ...new Set(
      spots.map((s) => s.communes?.nom).filter(Boolean)
    ),
  ];

  const filtresCouleurs = [
    { cle: "Toutes", label: "Toutes couleurs" },
    { cle: "rouge", label: "Rouge (> 90 j)" },
    { cle: "orange", label: "Orange (30–90 j)" },
    { cle: "vert", label: "Vert (< 30 j)" },
  ];

  const visibles = spots.filter((s) => {
    const matchCommune =
      commune === "Toutes" || s.communes?.nom === commune;

    const matchCouleur =
      couleur === "Toutes" ||
      etat(s.derniere_collecte) === couleur;

    return (
      matchCommune &&
      matchCouleur &&
      s.latitude != null &&
      s.longitude != null
    );
  });

  const choisi = spots.find((s) => s.id === selection);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        background: BEIGE,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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

      <div
        style={{
          display: "flex",
          gap: 8,
          padding: "8px 16px",
          overflowX: "auto",
        }}
      >
        {communes.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCommune(c);
              setSelection(null);
            }}
            style={{
              flex: "0 0 auto",
              padding: "8px 16px",
              borderRadius: 999,
              border: `1px solid ${
                c === commune ? TEAL : "#d8d2c6"
              }`,
              background: c === commune ? TEAL : "white",
              color: c === commune ? "white" : "#222",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          padding: "0 16px 8px",
          overflowX: "auto",
        }}
      >
        {filtresCouleurs.map(({ cle, label }) => {
          const actif = cle === couleur;
          const pastille = ETATS[cle]?.fill;

          return (
            <button
              key={cle}
              onClick={() => {
                setCouleur(cle);
                setSelection(null);
              }}
              style={{
                flex: "0 0 auto",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                borderRadius: 999,
                border: `1px solid ${
                  actif ? pastille || TEAL : "#d8d2c6"
                }`,
                background: actif ? pastille || TEAL : "white",
                color: actif ? "white" : "#222",
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              {pastille && (
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: actif ? "white" : pastille,
                  }}
                />
              )}

              {label}
            </button>
          );
        })}
      </div>

      {erreur && (
        <p style={{ padding: 8, margin: 0 }}>
          Erreur : {erreur}
        </p>
      )}

      <div
        style={{
          flex: 1,
          position: "relative",
          minHeight: 0,
        }}
      >
        <MapContainer
          center={[48.38, -4.45]}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {visibles.map((s) => (
            <CircleMarker
              key={s.id}
              center={[s.latitude, s.longitude]}
              radius={s.id === selection ? 14 : 11}
              eventHandlers={{
                click: () => setSelection(s.id),
              }}
              pathOptions={{
                color: s.id === selection ? "#111" : "white",
                weight: s.id === selection ? 3 : 2,
                fillColor: ETATS[etat(s.derniere_collecte)].fill,
                fillOpacity: 1,
              }}
            />
          ))}
        </MapContainer>

        {choisi && (
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              bottom: 12,
              zIndex: 1000,
              background: "white",
              borderRadius: 16,
              padding: 16,
              boxShadow: "0 2px 10px rgba(0,0,0,.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <strong style={{ fontSize: 17 }}>
                {choisi.nom}
              </strong>

              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "2px 10px",
                  borderRadius: 999,
                  background:
                    ETATS[etat(choisi.derniere_collecte)].badgeBg,
                  color:
                    ETATS[etat(choisi.derniere_collecte)].badgeText,
                }}
              >
                {ETATS[etat(choisi.derniere_collecte)].label}
              </span>
            </div>

            <div
              style={{
                fontSize: 14,
                color: "#444",
                margin: "4px 0 12px",
              }}
            >
              {choisi.communes?.nom} ·{" "}
              {texteEtat(choisi.derniere_collecte)}
            </div>

            <a
              href="/sorties"
              style={{
                display: "block",
                textAlign: "center",
                padding: 12,
                borderRadius: 999,
                background: TEAL,
                color: "white",
                fontWeight: 700,
                fontSize: 15,
                textDecoration: "none",
              }}
            >
              Voir les sorties
            </a>
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 16,
          padding: "8px 16px",
          fontSize: 12,
          color: "#333",
          flexWrap: "wrap",
        }}
      >
        {[
          ["rouge", "> 90 j"],
          ["orange", "30 à 90 j"],
          ["vert", "< 30 j"],
        ].map(([cle, texte]) => (
          <span
            key={cle}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: ETATS[cle].fill,
                border: "2px solid white",
                boxShadow: "0 0 0 1px #bbb",
              }}
            />

            {ETATS[cle].label} : {texte}
          </span>
        ))}
      </div>

      <Nav />
    </div>
  );
}
