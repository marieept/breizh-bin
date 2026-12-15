"use client";

const TEAL = "#0f6b75";

export default function Header() {
  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 16px",
        background: TEAL,
        color: "white",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.12)",
      }}
    >
      <a
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          textDecoration: "none",
          color: "white",
        }}
      >
        <img
          src="/logo.png"
          alt="Logo Breizh & Bin"
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid white",
            background: "white",
          }}
        />
        <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.3px" }}>
          Breizh &amp; Bin
        </span>
      </a>

      <span
        style={{
          fontSize: 12,
          fontWeight: 600,
          padding: "4px 10px",
          borderRadius: 999,
          background: "rgba(255, 255, 255, 0.16)",
          color: "white",
        }}
      >
        Rade de Brest
      </span>
    </header>
  );
}