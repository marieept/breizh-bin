"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function couleur(date) {
  if (!date) return "red";
  const jours = (Date.now() - new Date(date).getTime()) / 86400000;
  if (jours < 30) return "green";
  if (jours < 90) return "orange";
  return "red";
}

export default function Carte() {
  const [spots, setSpots] = useState([]);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    supabase
      .from("spots")
      .select("id, nom, latitude, longitude, derniere_collecte, communes(nom)")
      .then(({ data, error }) => {
        if (error) setErreur(error.message);
        else setSpots(data);
      });
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#f5f0e8" }}>
      {/* En-tête */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 16px",
          background: "#f5f0e8",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: "#0f6b75" }}>Breizh &amp; Bin</span>
        <span style={{ fontSize: 13, color: "#555" }}>Rade de Brest</span>
      </header>

      {erreur && <p style={{ padding: 8, margin: 0 }}>Erreur : {erreur}</p>}

      {/* Carte + légende */}
      <div style={{ flex: 1, position: "relative" }}>
        <MapContainer center={[48.38, -4.45]} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {spots.map((s) => (
            <CircleMarker
              key={s.id}
              center={[s.latitude, s.longitude]}
              radius={12}
              pathOptions={{
                color: "white",
                fillColor: couleur(s.derniere_collecte),
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <b>{s.nom}</b>
                <br />
                {s.communes?.nom}
                <br />
                {s.derniere_collecte
                  ? `Dernière collecte : ${s.derniere_collecte}`
                  : "Aucune collecte enregistrée"}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 12,
            zIndex: 1000,
            background: "white",
            padding: "6px 10px",
            borderRadius: 8,
            fontSize: 12,
            boxShadow: "0 1px 4px rgba(0,0,0,.3)",
          }}
        >
          🔴 &gt; 90 j · 🟠 30 à 90 j · 🟢 &lt; 30 j
        </div>
      </div>
    </div>
  );
}