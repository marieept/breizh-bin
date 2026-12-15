
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TEAL = "#0f6b75";

export default function Nav() {
  const path = usePathname();

  const items = [
    ["/", "Accueil"],
    ["/carte", "Carte"],
    ["/sorties", "Sorties"],
    ["/classement", "Classement"],
  ];

  const actif = (href) =>
    href === "/"
      ? path === "/"
      : path === href || path.startsWith(href + "/");

  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: "flex",
        width: "100%",
        justifyContent: "space-around",
        alignItems: "center",
        width: "100%",
        boxSizing: "border-box",
        background: "white",
        borderBottom: "1px solid #e5dfd3",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
        fontSize: 14,
      }}
    >
      {items.map(([href, label]) => {
        const isActive = actif(href);
        return (
          <Link
            key={href}
            href={href}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "11px 0",
              color: isActive ? TEAL : "#6b7779",
              fontWeight: isActive ? 700 : 500,
              textDecoration: "none",
              borderBottom: isActive ? `3px solid ${TEAL}` : "3px solid transparent",
              transition: "color 0.15s, border-color 0.15s",
            }}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
