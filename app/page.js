"use client";

import dynamic from "next/dynamic";

const Carte = dynamic(() => import("./Carte"), { ssr: false });

export default function Home() {
  return <Carte />;
}