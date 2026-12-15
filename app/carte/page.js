"use client";

import dynamic from "next/dynamic";

const Carte = dynamic(() => import("../Carte"), {
  ssr: false,
  loading: () => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100dvh", background: "#f5f0e8", color: "#0f6b75", fontWeight: 600 }}>
      Chargement de la carte…
    </div>
  ),
});

export default function CartePage() {
  return <Carte />;
}