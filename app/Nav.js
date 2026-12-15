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
  ];

  const actif = (href) =>
    href === "/" ? path === "/" : path === href || path.startsWith(href + "/");

  return (
    <nav
      style={{
        position: "sticky",
        bottom: 0,
        zIndex: 1000,
        display: "flex",
        justifyContent: "space-around",
        padding: "12px 0",
        paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
        background: "white",
        borderTop: "1px solid #e5dfd3",
        fontSize: 13,
      }}
    >
      {items.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          style={{
            color: actif(href) ? TEAL : "#999",
            fontWeight: actif(href) ? 700 : 400,
            textDecoration: "none",
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}