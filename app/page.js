"use client";

import Link from "next/link";
import Header from "./Header";
import Nav from "./Nav";

const TEAL = "#0f6b75";
const BEIGE = "#f5f0e8";

export default function Accueil() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh", background: BEIGE, color: "#1c2b2d" }}>
      <Header />

      <main style={{ flex: 1, padding: "20px 16px 32px", maxWidth: 680, margin: "0 auto", width: "100%" }}>
        {/* Section Hero */}
        <section
          style={{
            background: "white",
            borderRadius: 20,
            padding: "24px 20px",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.06)",
            textAlign: "center",
          }}
        >
          <img
            src="/logo.png"
            alt="Logo Breizh & Bin"
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              objectFit: "cover",
              border: `3px solid ${TEAL}`,
              marginBottom: 12,
            }}
          />
          <span
            style={{
              display: "inline-block",
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              padding: "4px 12px",
              borderRadius: 999,
              background: "#e3f1f3",
              color: TEAL,
              marginBottom: 10,
            }}
          >
            Action citoyenne · Rade de Brest
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.2, margin: "4px 0 12px", color: "#132a2e" }}>
            Protégeons ensemble le littoral de la rade de Brest
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: "#4a5c5e", margin: "0 0 20px" }}>
            <strong>Breizh &amp; Bin</strong> recense l&apos;état de propreté des plages, criques et cales autour de Brest pour cibler les zones prioritaires et organiser des ramassages citoyens.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Link
              href="/carte"
              style={{
                display: "block",
                padding: "14px 20px",
                borderRadius: 999,
                background: TEAL,
                color: "white",
                fontWeight: 700,
                fontSize: 16,
                textDecoration: "none",
                boxShadow: "0 3px 8px rgba(15, 107, 117, 0.25)",
              }}
            >
              Explorer la carte des spots
            </Link>
            <Link
              href="/sorties"
              style={{
                display: "block",
                padding: "12px 20px",
                borderRadius: 999,
                background: "white",
                color: TEAL,
                border: `2px solid ${TEAL}`,
                fontWeight: 700,
                fontSize: 15,
                textDecoration: "none",
              }}
            >
              Rejoindre une sortie de collecte
            </Link>
          </div>
        </section>

        {/* Comment ça marche */}
        <section style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700, margin: "0 0 12px 4px", color: "#132a2e" }}>
            Comment ça marche ?
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              {
                numero: "1",
                titre: "Repérez les spots prioritaires",
                texte: "Consultez la carte interactive filtrable par commune et par niveau d'urgence.",
              },
              {
                numero: "2",
                titre: "Participez ou créez une collecte",
                texte: "Inscrivez-vous à une sortie prévue près de chez vous ou proposez un créneau sur un spot.",
              },
              {
                numero: "3",
                titre: "Suivez l'impact sur la rade",
                texte: "Chaque collecte met à jour l'état du spot pour visualiser l'effort collectif au fil des semaines.",
              },
            ].map((etape) => (
              <div
                key={etape.numero}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  background: "white",
                  borderRadius: 16,
                  padding: 16,
                  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.06)",
                }}
              >
                <div
                  style={{
                    flex: "0 0 32px",
                    height: 32,
                    borderRadius: "50%",
                    background: TEAL,
                    color: "white",
                    fontWeight: 700,
                    fontSize: 15,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {etape.numero}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{etape.titre}</div>
                  <div style={{ fontSize: 14, lineHeight: 1.45, color: "#4a5c5e" }}>{etape.texte}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Code couleur des spots */}
        <section
          style={{
            marginTop: 24,
            background: "white",
            borderRadius: 16,
            padding: 18,
            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.06)",
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 6px", color: "#132a2e" }}>
            Comprendre les couleurs de la carte
          </h2>
          <p style={{ fontSize: 13, color: "#555", margin: "0 0 14px" }}>
            La couleur de chaque point indique l&apos;ancienneté de la dernière collecte enregistrée :
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              {
                couleur: "#d64545",
                titre: "Plus de 90 jours (ou jamais collecté)",
                detail: "Zone prioritaire nécessitant un ramassage rapide.",
              },
              {
                couleur: "#e8a82e",
                titre: "Entre 30 et 90 jours",
                detail: "Zone à surveiller, une nouvelle sortie est bienvenue.",
              },
              {
                couleur: "#2e8b57",
                titre: "Moins de 30 jours",
                detail: "Spot nettoyé récemment par la communauté.",
              },
            ].map((item) => (
              <div key={item.titre} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <span
                  style={{
                    flex: "0 0 14px",
                    height: 14,
                    marginTop: 3,
                    borderRadius: "50%",
                    background: item.couleur,
                    border: "2px solid white",
                    boxShadow: "0 0 0 1px #bbb",
                  }}
                />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#1c2b2d" }}>{item.titre}</div>
                  <div style={{ fontSize: 13, color: "#555" }}>{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Nav />
    </div>
  );
}