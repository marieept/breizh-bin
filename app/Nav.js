"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TEAL = "#0f6b75";

export default function Nav() {
  const path = usePathname();
  const items = [
    ["/", "Carte"],
    ["/sorties", "Sorties"],
  ];
  return (
    <nav style={{ display: "flex", justifyContent: "space-around", padding: "12px 0", background: "white", borderTop: "1px solid #e5dfd3", fontSize: 13 }}>
      {items.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          style={{ color: path === href ? TEAL : "#999", fontWeight: path === href ? 700 : 400, textDecoration: "none" }}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}