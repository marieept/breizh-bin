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
    <>
      {erreur && <p style={{ padding: 8 }}>Erreur : {erreur}</p>}
      <MapContainer center={[48.38, -4.45]} zoom={12} style={{ height: "100vh" }}>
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
    </>
  );
}